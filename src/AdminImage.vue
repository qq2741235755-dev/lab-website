<script setup>
import { ref, watch, nextTick } from 'vue'
import { asset, upload } from './api/client.js'

const props = defineProps({ modelValue: String, label: String, square: Boolean })
const emit = defineEmits(['update:modelValue', 'busy', 'cropping'])
const error = ref(''),
  uploading = ref(false),
  canvas = ref(null),
  cropping = ref(false)
const zoom = ref(1),
  horizontal = ref(50),
  vertical = ref(50)
let source

function draw() {
  if (!source || !canvas.value) return
  const size = Math.min(source.width, source.height) / zoom.value
  canvas.value
    .getContext('2d')
    .drawImage(
      source,
      ((source.width - size) * horizontal.value) / 100,
      ((source.height - size) * vertical.value) / 100,
      size,
      size,
      0,
      0,
      640,
      640,
    )
}
watch([zoom, horizontal, vertical], draw)
watch(cropping, (value) => emit('cropping', value))

async function send(file) {
  if (!file || file.size > 1.5 * 1024 * 1024) throw new Error('请选择不超过 1.5 MB 的图片。')
  const url = await upload(file)
  emit('update:modelValue', url)
  cropping.value = false
}

async function run(action) {
  error.value = ''
  uploading.value = true
  emit('busy', true)
  try {
    await action()
  } catch (e) {
    error.value = e.message || '上传失败，请稍后重试。'
  } finally {
    uploading.value = false
    emit('busy', false)
  }
}

function updatePath(event) {
  error.value = ''
  emit('update:modelValue', event.target.value.trim())
}

function choose(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file) return
  run(async () => {
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type))
      throw new Error('仅支持 JPG、PNG、WebP、GIF。')
    if (!props.square) return send(file)
    if (file.size > 12 * 1024 * 1024) throw new Error('待裁剪原图请小于 12 MB。')
    const img = new Image()
    img.src = URL.createObjectURL(file)
    try {
      await img.decode()
    } catch {
      throw new Error('图片无法读取，请换一张。')
    } finally {
      URL.revokeObjectURL(img.src)
    }
    source = img
    zoom.value = 1
    horizontal.value = vertical.value = 50
    cropping.value = true
    await nextTick()
    draw()
  })
}
function confirmCrop() {
  run(async () => {
    const blob = await new Promise((resolve) => canvas.value.toBlob(resolve, 'image/webp', 0.91))
    if (!blob) throw new Error('当前浏览器不支持图片处理。')
    await send(new File([blob], 'avatar.' + blob.type.split('/')[1], { type: blob.type }))
  })
}
</script>
<template>
  <section class="media">
    <div class="media-line">
      <img v-if="modelValue" :src="asset(modelValue)" :alt="label" :class="{ square }" />
      <div>
        <label
          >{{ label }}
          <input
            :value="modelValue?.startsWith('data:') ? '' : modelValue"
            :placeholder="
              modelValue?.startsWith('data:') ? '已嵌入图片，可输入新地址替换' : '/images/… 或 https://…'
            "
            @input="updatePath"
          />
        </label>
        <div class="controls">
          <label class="pick"
            >{{ uploading ? '处理中…' : square ? '上传头像' : '上传图片' }}
            <input
              class="file"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              :disabled="uploading"
              @change="choose"
            />
          </label>
          <button v-if="modelValue" type="button" @click="$emit('update:modelValue', '')">清除</button>
          <small>{{ square ? '自动裁剪为正方形' : 'JPG / PNG / WebP / GIF，≤ 1.5 MB' }}</small>
        </div>
      </div>
    </div>
    <div v-if="cropping" class="crop">
      <canvas ref="canvas" width="640" height="640" />
      <div>
        <label>缩放<input v-model.number="zoom" type="range" min="1" max="4" step=".01" /></label>
        <label>左右<input v-model.number="horizontal" type="range" min="0" max="100" /></label>
        <label>上下<input v-model.number="vertical" type="range" min="0" max="100" /></label>
        <div class="controls">
          <button type="button" @click="confirmCrop">确认裁剪并上传</button>
          <button type="button" @click="cropping = false">取消</button>
        </div>
      </div>
    </div>
    <p role="alert" v-if="error">{{ error }}</p>
  </section>
</template>
<style scoped>
.media {
  grid-column: 1/-1;
  min-width: 0;
}
.media-line,
.crop,
.controls {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.media-line > div,
.crop > div {
  flex: 1;
  min-width: min(200px, 100%);
}
img,
canvas {
  width: 150px;
  height: 96px;
  object-fit: cover;
  border-radius: 7px;
  background: #edf2f7;
}
img.square,
canvas {
  width: 106px;
  height: 106px;
  border-radius: 50%;
}
canvas {
  width: min(190px, 100%);
  height: auto;
}
.crop {
  margin-top: 14px;
  background: #f6f8fb;
  padding: 16px;
  border-radius: 8px;
}
label {
  display: block;
  font-weight: 600;
  color: #273e58;
  font-size: 14px;
}
input {
  display: block;
  width: 100%;
  border: 1px solid #d6dfe9;
  border-radius: 6px;
  padding: 10px;
  margin-top: 6px;
  font: inherit;
  font-weight: 400;
  color: #223a55;
  background: white;
}
input[type='range'] {
  accent-color: #1664f2;
  padding: 0;
  margin: 4px 0 8px;
}
.controls {
  gap: 12px;
  margin-top: 8px;
}
small {
  color: #5a6c80;
  font-size: 12px;
}
button,
.pick {
  position: relative;
  background: none;
  color: #1459d5;
  padding: 0;
  border: none;
  cursor: pointer;
  font-size: 14px;
}
.file {
  position: absolute;
  inset: 0;
  height: 100%;
  padding: 0;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.pick:focus-within {
  outline: 2px solid #1664f2;
}
p {
  color: #ae2727;
  margin: 8px 0;
}
</style>
