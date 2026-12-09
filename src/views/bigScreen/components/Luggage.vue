<template>
  <div class="m-luggage">
    <Title title="手提行李">
      <template #icon>
        <RocketOutlined style="color: var(--accent);" />
      </template>
    </Title>
    <div class="base-info">
      <div
        class="luggage-image"
        :style="{ width: previewSize === 3 ? '600px' : '400px' }"
      >
        <swiper
          :slides-per-view="previewSize"
          :space-between="20"
        >
          <swiper-slide>
            <div class="image-item">
              <div class="image-info">
                <a-tag color="#f00">高危</a-tag>
                <span style="color: var(--color-text-secondary);">图像编码：</span>
                <span class="image-code">FDX4567</span>
              </div>
              <a-image
                src="https://images.unsplash.com/photo-1761418022889-be76e17d9258?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=764"
                alt=""
                style="width: 100%; height: 120px;"
              />
              <a-image
                src="https://images.unsplash.com/photo-1761418022889-be76e17d9258?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=764"
                alt=""
                class="mt-1"
                style="width: 100%; height: 120px;"
              />
              <div class="mt-1">
                <CheckCircleOutlined style="color: var(--color-success);" />
                征税 退运 鉴定 暂存
              </div>
            </div>
          </swiper-slide>
          <swiper-slide>
            <div class="image-item">
              <div class="image-info">
                <a-tag color="#f00">高危</a-tag>
                <span style="color: var(--color-text-secondary);">图像编码：</span>
                <span class="image-code">FDX4567</span>
              </div>
              <a-image
                src="https://images.unsplash.com/photo-1761418022889-be76e17d9258?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=764"
                alt=""
                style="width: 100%; height: 120px;"
              />
              <a-image
                src="https://plus.unsplash.com/premium_photo-1761167847376-f154e6d84cc4?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=685"
                alt=""
                class="mt-1"
                style="width: 100%; height: 120px;"
              />
              <div class="mt-1">
                <CheckCircleOutlined style="color: var(--color-success);" />
                征税 退运 鉴定 暂存
              </div>
            </div>
          </swiper-slide>
          <swiper-slide>
            <div class="image-item">
              <div class="image-info">
                <a-tag color="#f00">高危</a-tag>
                <span style="color: var(--color-text-secondary);">图像编码：</span>
                <span class="image-code">FDX4567</span>
              </div>
              <a-image
                src="https://images.unsplash.com/photo-1761418022889-be76e17d9258?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=764"
                alt=""
                style="width: 100%; height: 120px;"
              />
              <a-image
                src="https://images.unsplash.com/photo-1761246969211-4757c50faf45?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1331"
                alt=""
                class="mt-1"
                style="width: 100%; height: 120px;"
              />
              <div class="mt-1">
                <CheckCircleOutlined style="color: var(--color-success);" />
                征税 退运 鉴定 暂存
              </div>
            </div>
          </swiper-slide>
        </swiper>
      </div>
      <div class="luggage-info">
        <div class="deal-info">
          <div class="title mb-2">处置信息</div>
          <p>1.布控指令和现场检查结果不一致</p>
          <p>2.AI智审结果和现场查验物品不一致</p>
          <p>3.AI智审结果和现场查验物品不一致</p>
          <p>4.物品信息照片：</p>
          <swiper
            :slides-per-view="3"
          >
            <swiper-slide style="margin-right: 6px;">
              <a-image
                src="https://images.unsplash.com/photo-1761418022889-be76e17d9258?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=764"
                alt=""
                style="width: 100px; height: 75px;"
              />
            </swiper-slide>
            <swiper-slide style="margin-right: 6px;">
              <a-image
                src="https://images.unsplash.com/photo-1761072195994-82158b4fc27d?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=687"
                alt=""
                style="width: 100px; height: 75px;"
              />
            </swiper-slide>
            <swiper-slide style="margin-right: 6px;">
              <a-image
                src="https://images.unsplash.com/photo-1761418022889-be76e17d9258?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=764"
                alt=""
                style="width: 100px; height: 75px;"
              />
            </swiper-slide>
            <swiper-slide style="margin-right: 6px;">
              <a-image
                src="https://images.unsplash.com/photo-1761418022889-be76e17d9258?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=764"
                alt=""
                style="width: 100px; height: 75px;"
              />
            </swiper-slide>
          </swiper>
        </div>
        <div class="register-info ml-2">
          <div class="title mb-2">登记信息</div>
          <div class="flex justify-between">
            <p>物品名称：书</p>
            <p>物品数量：2个</p>
          </div>
          <div class="flex justify-between">
            <p>物品重量：500克</p>
            <p>物品类别：书籍</p>
          </div>
          <div class="flex justify-between">
            <p>处置意见：征税方行</p>
            <p>征税金额：40元</p>
          </div>
          <div class="flex justify-between">
            <p>处置状态：放行</p>
          </div>
          <div class="flex justify-between">
            <p>屏采照片：</p>
          </div>
          <swiper
            :slides-per-view="3"
          >
            <swiper-slide style="margin-right: 6px;">
              <a-image
                src="https://images.unsplash.com/photo-1761477102698-634668f83bee?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1171"
                alt=""
                style="width: 100px; height: 75px;"
              />
            </swiper-slide>
            <swiper-slide style="margin-right: 6px;">
              <a-image
                src="https://images.unsplash.com/photo-1761512169411-523f89a7762a?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=735"
                alt=""
                style="width: 100px; height: 75px;"
              />
            </swiper-slide>
            <swiper-slide style="margin-right: 6px;">
              <a-image
                src="https://images.unsplash.com/photo-1761404984667-16d6c9158c59?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=687"
                alt=""
                style="width: 100px; height: 75px;"
              />
            </swiper-slide>
            <swiper-slide style="margin-right: 6px;">
              <a-image
                src="https://images.unsplash.com/photo-1761418022889-be76e17d9258?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=764"
                alt=""
                style="width: 100px; height: 75px;"
              />
            </swiper-slide>
          </swiper>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import {
    RocketOutlined,
    CheckCircleOutlined
  } from '@ant-design/icons-vue'
  import { Swiper, SwiperSlide } from 'swiper/vue'
  import 'swiper/css'
  import Title from './Title.vue'

  const previewSize = ref(2)
  const resizeChart = () => {
    const width = document.querySelector('.m-luggage')?.clientWidth || 0
    console.log("🚀 ~ resizeChart ~ width:", width)
    if (width > 1200) {
      previewSize.value = 3
    } else {
      previewSize.value = 2
    }
  }

  onMounted(() => {
    resizeChart()
  })

  defineExpose({
    resizeChart
  })
</script>

<style scoped lang='less'>
.m-luggage {
  width: 100%;
  height: 100%;
  padding: 16px 12px;
  background-color: var(--bg-panel);
  border-radius: 2px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
  user-select: none;

  container-type: inline-size; /* 监听容器的内联方向尺寸（即宽度） */
  /* 可选：给容器起个名字，方便后续查询 */
  container-name: my-luggage;

  .base-info {
    display: flex;
    // margin-top: 12px;

    .luggage-image {
      width: 400px;
      margin-bottom: -8px;

      .swiper {
        padding: 8px;
      }
      .swiper-slide {
        margin-right: 10px;
      }

      .image-item {
        display: flex;
        flex-direction: column;
        width: 188px;
        height: 320px;
        padding: 8px;
        border-radius: 4px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
        transition: all 0.3s;

        &:hover {
          background-color: var(--accent-soft);
        }
      }
      .image-info {
        display: flex;
        align-items: center;
        flex-wrap: nowrap;
        margin-bottom: 8px;
        font-size: 12px;
      }
      .image-code {
        width: 60px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .luggage-info {
      flex: 1;
      display: flex;
      padding: 8px;
      margin-left: 12px;
      margin-top: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);

      .deal-info {
        width: 312px;
      }
      .register-info {
        // flex: 1;
        width: 312px;
        margin-left: 12px;
      }
    }
  }

  /* 当容器宽度 ≤ 600px时，隐藏子元素 */
  @container my-luggage (max-width: 1000px) {
    .register-info {
      display: none;
    }
  }
  /* 当容器宽度 ≤ 600px时，隐藏子元素 */
  @container my-luggage (max-width: 700px) {
    .luggage-info {
      display: none !important;
    }
  }
}


</style>
