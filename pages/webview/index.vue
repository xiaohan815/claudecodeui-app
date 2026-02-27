<template>
  <view class="container">
    <!-- Loading State -->
    <view class="loading-container" v-if="isLoading">
      <view class="loading-spinner"></view>
      <text class="loading-text">Connecting to server...</text>
    </view>

    <!-- Error State -->
    <view class="error-container" v-else-if="loadError">
      <text class="error-icon">⚠️</text>
      <text class="error-title">Connection Failed</text>
      <text class="error-message">{{ loadError }}</text>
      <view class="btn btn-primary" @click="retryLoad">
        <text class="btn-text">Retry</text>
      </view>
      <view class="btn btn-secondary" @click="goBack">
        <text class="btn-text">Go Back</text>
      </view>
    </view>

    <!-- WebView -->
    <web-view
      v-else
      :src="webviewUrl"
      @message="handleMessage"
      @error="handleError"
    ></web-view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      serverId: '',
      isLoading: true,
      loadError: null,
      webviewUrl: '',
      server: null
    }
  },
  onLoad(options) {
    if (options && options.serverId) {
      this.serverId = options.serverId
      this.initializeWebview()
    } else {
      this.loadError = 'No server selected'
      this.isLoading = false
    }
  },
  methods: {
    async initializeWebview() {
      try {
        // Load servers from storage
        const servers = uni.getStorageSync('servers')
        if (!servers) {
          this.loadError = 'No servers configured'
          this.isLoading = false
          return
        }

        const serversList = JSON.parse(servers)
        this.server = serversList.find(s => s.id === this.serverId)

        if (!this.server) {
          this.loadError = 'Server not found'
          this.isLoading = false
          return
        }

        // Build the URL with token
        const protocol = this.server.useHttps ? 'https' : 'http'
        const authToken = uni.getStorageSync('auth-' + this.serverId)
        let url = `${protocol}://${this.server.host}:${this.server.port}`

        if (authToken) {
          url += `?token=${encodeURIComponent(authToken)}&mobile=true`
        } else {
          url += '?mobile=true'
        }

        this.webviewUrl = url

        setTimeout(() => {
          this.isLoading = false
        }, 500)
      } catch (e) {
        console.error('Failed to initialize webview:', e)
        this.loadError = 'Failed to load server configuration'
        this.isLoading = false
      }
    },
    handleMessage(event) {
      console.log('WebView message:', event)

      const data = event.detail?.data
      if (!data) return

      const messages = Array.isArray(data) ? data : [data]

      messages.forEach((msg) => {
        this.handleBridgeMessage(msg)
      })
    },
    handleBridgeMessage(message) {
      switch (message.type) {
        case 'SAVE_AUTH':
          if (message.data && message.data.token && message.data.user) {
            uni.setStorageSync('auth-' + this.serverId, message.data.token)
            uni.showToast({ title: 'Logged in', icon: 'success' })
          }
          break

        case 'LOGOUT':
          try {
            uni.removeStorageSync('auth-' + this.serverId)
          } catch (e) {
            console.error('Failed to remove auth:', e)
          }
          uni.showToast({ title: 'Logged out', icon: 'none' })
          uni.navigateBack()
          break

        case 'OPEN_EXTERNAL':
          if (message.data && message.data.url) {
            // #ifdef APP-PLUS
            plus.runtime.openURL(message.data.url)
            // #endif
            // #ifdef H5
            window.open(message.data.url, '_blank')
            // #endif
          }
          break

        case 'COPY_TEXT':
          if (message.data && message.data.text) {
            uni.setClipboardData({
              data: message.data.text,
              success: () => {
                uni.showToast({ title: 'Copied', icon: 'success' })
              }
            })
          }
          break

        case 'SHOW_TOAST':
          uni.showToast({
            title: message.data ? message.data.message : '',
            icon: 'none',
            duration: message.data ? message.data.duration || 2000 : 2000
          })
          break

        case 'TOKEN_EXPIRED':
          try {
            uni.removeStorageSync('auth-' + this.serverId)
          } catch (e) {
            console.error('Failed to remove auth:', e)
          }
          uni.showToast({ title: 'Session expired', icon: 'none' })
          uni.navigateBack()
          break

        default:
          console.log('Unknown message type:', message.type)
      }
    },
    handleError(event) {
      console.error('WebView error:', event)
      this.loadError = 'Failed to load page'
      this.isLoading = false
    },
    retryLoad() {
      this.loadError = null
      this.isLoading = true
      this.initializeWebview()
    },
    goBack() {
      uni.navigateBack()
    }
  }
}
</script>

<style scoped>
.container {
  width: 100%;
  height: 100%;
  background-color: #0f0f1a;
  overflow: hidden;
}

.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 20px;
  overflow: hidden;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #3d3d5c;
  border-top-color: #8b5cf6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 16px;
  color: #a1a1aa;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.error-title {
  font-size: 20px;
  font-weight: 600;
  color: #e4e4e7;
  margin-bottom: 8px;
}

.error-message {
  font-size: 14px;
  color: #71717a;
  text-align: center;
  margin-bottom: 24px;
}

.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  border-radius: 8px;
  margin-bottom: 12px;
  min-width: 120px;
}

.btn-primary {
  background-color: #8b5cf6;
}

.btn-secondary {
  background-color: #252542;
}

.btn-text {
  color: white;
  font-size: 14px;
  font-weight: 500;
}
</style>