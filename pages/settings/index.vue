<template>
  <view class="container">
    <view class="header">
      <text class="title">Settings</text>
    </view>

    <view class="settings-section">
      <text class="section-title">About</text>

      <view class="setting-item">
        <text class="setting-label">App Version</text>
        <text class="setting-value">1.0.0</text>
      </view>

      <view class="setting-item">
        <text class="setting-label">Framework</text>
        <text class="setting-value">uni-app Vue 3</text>
      </view>
    </view>

    <view class="settings-section">
      <text class="section-title">Storage</text>

      <view class="setting-item" @click="showStorageInfo">
        <text class="setting-label">View Storage</text>
        <text class="setting-value">→</text>
      </view>

      <view class="setting-item danger" @click="confirmClearCache">
        <text class="setting-label danger">Clear All Data</text>
        <text class="setting-value">🔒</text>
      </view>
    </view>

    <!-- Footer -->
    <view class="footer">
      <text class="footer-text">ClaudeCodeUI Mobile App</text>
    </view>

    <!-- Confirm Modal -->
    <view class="modal-overlay" v-if="showConfirm" @click="showConfirm = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ confirmTitle }}</text>
        </view>
        <view class="modal-body">
          <text class="confirm-text">{{ confirmMessage }}</text>
        </view>
        <view class="modal-footer">
          <view class="btn btn-secondary" @click="showConfirm = false">
            <text class="btn-text">Cancel</text>
          </view>
          <view class="btn btn-danger" @click="confirmAction">
            <text class="btn-text">{{ confirmActionText }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      showConfirm: false,
      confirmTitle: '',
      confirmMessage: '',
      confirmActionText: '',
      confirmCallback: null
    }
  },
  methods: {
    showStorageInfo() {
      try {
        const servers = uni.getStorageSync('servers')
        const serverCount = servers ? JSON.parse(servers).length : 0

        let info = 'Servers: ' + serverCount + '\n\n'

        // Get all storage keys
        const res = uni.getStorageInfoSync()
        info += 'Storage keys: ' + res.keys.length
        info += '\nCurrent size: ' + res.currentSize + ' bytes'

        uni.showModal({
          title: 'Storage Info',
          content: info,
          showCancel: false
        })
      } catch (e) {
        console.error('Failed to get storage info:', e)
      }
    },
    confirmClearCache() {
      this.showConfirm = true
      this.confirmTitle = 'Clear All Data'
      this.confirmMessage = 'This will delete all servers and authentication data. Are you sure?'
      this.confirmActionText = 'Clear'
      this.confirmCallback = () => {
        try {
          uni.clearStorageSync()
          uni.showToast({ title: 'Data cleared', icon: 'success' })
        } catch (e) {
          console.error('Failed to clear storage:', e)
        }
      }
    },
    confirmAction() {
      this.showConfirm = false
      if (this.confirmCallback) {
        this.confirmCallback()
        this.confirmCallback = null
      }
    }
  }
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background-color: #0f0f1a;
  padding: 20px;
}

.header {
  margin-bottom: 24px;
}

.title {
  font-size: 28px;
  font-weight: bold;
  color: #e4e4e7;
}

.settings-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 12px;
  font-weight: 600;
  color: #71717a;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
  display: block;
}

.setting-item {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  background-color: #1a1a2e;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 1px;
}

.setting-item:first-of-type {
  border-radius: 8px 8px 0 0;
}

.setting-item:last-of-type {
  border-radius: 0 0 8px 8px;
  margin-bottom: 0;
}

.setting-item:only-of-type {
  border-radius: 8px;
}

.setting-item.danger {
  background-color: rgba(239, 68, 68, 0.1);
}

.setting-label {
  font-size: 15px;
  color: #e4e4e7;
}

.setting-label.danger {
  color: #ef4444;
}

.setting-value {
  font-size: 14px;
  color: #71717a;
}

.footer {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.footer-text {
  font-size: 12px;
  color: #52525b;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: #1a1a2e;
  border-radius: 16px;
  width: 90%;
  max-width: 320px;
  overflow: hidden;
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid #252542;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #e4e4e7;
}

.modal-body {
  padding: 20px;
}

.confirm-text {
  font-size: 14px;
  color: #a1a1aa;
  text-align: center;
}

.modal-footer {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #252542;
}

.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 20px;
  border-radius: 8px;
  min-width: 80px;
}

.btn-secondary {
  background-color: #252542;
}

.btn-danger {
  background-color: #ef4444;
}

.btn-text {
  color: white;
  font-size: 14px;
  font-weight: 500;
}
</style>