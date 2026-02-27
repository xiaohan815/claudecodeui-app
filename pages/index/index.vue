<template>
  <view class="container">
    <!-- Header -->
    <view class="header">
      <text class="title">ClaudeCodeUI</text>
      <text class="subtitle">Connect to your self-hosted server</text>
    </view>

    <!-- Server List -->
    <view class="server-list" v-if="servers.length > 0">
      <view class="section-header">
        <text class="section-title">Servers</text>
        <view class="btn btn-ghost add-btn" @click="showAddModal = true">
          <text class="btn-text">+ Add</text>
        </view>
      </view>

      <view
        v-for="server in servers"
        :key="server.id"
        class="server-card"
        @click="selectServer(server)"
      >
        <view class="server-info">
          <view class="server-header">
            <text class="server-name">{{ server.name }}</text>
            <view v-if="server.isDefault" class="default-badge">
              <text class="badge-text">Default</text>
            </view>
          </view>
          <text class="server-url">{{ getServerDisplayUrl(server) }}</text>
          <text class="server-last" v-if="server.lastConnected">
            Last: {{ formatLastConnected(server.lastConnected) }}
          </text>
        </view>
        <view class="server-actions">
          <view class="action-btn" @click.stop="testServerConnection(server)">
            <text class="action-text">Test</text>
          </view>
          <view class="action-btn" @click.stop="editServer(server)">
            <text class="action-text">Edit</text>
          </view>
          <view class="action-btn danger" @click.stop="confirmDelete(server)">
            <text class="action-text">Delete</text>
          </view>
        </view>
      </view>
    </view>

    <!-- Empty State -->
    <view class="empty-state" v-else>
      <text class="empty-icon">📡</text>
      <text class="empty-title">No servers configured</text>
      <text class="empty-desc">Add your ClaudeCodeUI server to get started</text>
      <view class="btn btn-primary add-server-btn" @click="showAddModal = true">
        <text class="btn-text">Add Server</text>
      </view>
    </view>

    <!-- Add/Edit Modal -->
    <view class="modal-overlay" v-if="showAddModal" @click="closeModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ editingServer ? 'Edit Server' : 'Add Server' }}</text>
          <view class="modal-close" @click="closeModal">
            <text class="close-text">×</text>
          </view>
        </view>
        <view class="modal-body">
          <view class="form-group">
            <text class="form-label">Server Name</text>
            <input
              class="input"
              v-model="formData.name"
              placeholder="My Server"
            />
          </view>

          <view class="form-group">
            <text class="form-label">Host / IP Address</text>
            <input
              class="input"
              v-model="formData.host"
              placeholder="192.168.1.100 or myserver.com"
            />
          </view>

          <view class="form-group">
            <text class="form-label">Port</text>
            <input
              class="input"
              type="number"
              v-model="formData.port"
              placeholder="3001"
            />
          </view>

          <view class="form-group row">
            <text class="form-label">Use HTTPS</text>
            <switch
              :checked="formData.useHttps"
              @change="formData.useHttps = $event.detail.value"
              color="#8b5cf6"
            />
          </view>

          <view class="form-group row">
            <text class="form-label">Set as Default</text>
            <switch
              :checked="formData.isDefault"
              @change="formData.isDefault = $event.detail.value"
              color="#8b5cf6"
            />
          </view>
        </view>
        <view class="modal-footer">
          <view class="btn btn-secondary" @click="testConnection" v-if="!editingServer">
            <text class="btn-text">{{ isTesting ? 'Testing...' : 'Test Connection' }}</text>
          </view>
          <view class="btn btn-primary" @click="saveServer">
            <text class="btn-text">{{ editingServer ? 'Update' : 'Add Server' }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- Test Result Modal -->
    <view class="modal-overlay" v-if="testResult" @click="testResult = null">
      <view class="modal-content small" @click.stop>
        <view class="modal-header">
          <text class="modal-title">Connection Test</text>
        </view>
        <view class="modal-body">
          <view class="test-result" :class="testResult.success ? 'success' : 'error'">
            <text class="test-icon">{{ testResult.success ? '✓' : '✕' }}</text>
            <text class="test-message">{{ testResult.message }}</text>
          </view>
        </view>
        <view class="modal-footer">
          <view class="btn btn-primary" @click="testResult = null">
            <text class="btn-text">OK</text>
          </view>
        </view>
      </view>
    </view>

    <!-- Delete Confirm Modal -->
    <view class="modal-overlay" v-if="deletingServer" @click="deletingServer = null">
      <view class="modal-content small" @click.stop>
        <view class="modal-header">
          <text class="modal-title">Delete Server</text>
        </view>
        <view class="modal-body">
          <text class="confirm-text">Are you sure you want to delete "{{ deletingServer.name }}"?</text>
        </view>
        <view class="modal-footer">
          <view class="btn btn-secondary" @click="deletingServer = null">
            <text class="btn-text">Cancel</text>
          </view>
          <view class="btn btn-danger" @click="doDelete">
            <text class="btn-text">Delete</text>
          </view>
        </view>
      </view>
    </view>

    <!-- Loading Overlay -->
    <view class="loading-overlay" v-if="isTesting">
      <view class="loading-content">
        <view class="loading-spinner"></view>
        <text class="loading-text">Testing connection...</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      servers: [],
      showAddModal: false,
      editingServer: null,
      deletingServer: null,
      testResult: null,
      isTesting: false,
      formData: {
        name: '',
        host: '',
        port: 3001,
        useHttps: false,
        isDefault: false
      }
    }
  },
  onLoad() {
    this.loadServers()
  },
  methods: {
    loadServers() {
      try {
        const stored = uni.getStorageSync('servers')
        if (stored) {
          this.servers = JSON.parse(stored)
        }
      } catch (e) {
        console.error('Failed to load servers:', e)
      }
    },
    saveServers() {
      try {
        uni.setStorageSync('servers', JSON.stringify(this.servers))
      } catch (e) {
        console.error('Failed to save servers:', e)
      }
    },
    getServerDisplayUrl(server) {
      const protocol = server.useHttps ? 'https' : 'http'
      return `${protocol}://${server.host}:${server.port}`
    },
    formatLastConnected(timestamp) {
      const date = new Date(timestamp)
      const now = new Date()
      const diff = now.getTime() - date.getTime()
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))

      if (days === 0) return 'Today'
      if (days === 1) return 'Yesterday'
      if (days < 7) return `${days} days ago`
      return date.toLocaleDateString()
    },
    selectServer(server) {
      uni.navigateTo({
        url: `/pages/webview/index?serverId=${server.id}`
      })
    },
    async testServerConnection(server) {
      this.isTesting = true
      const protocol = server.useHttps ? 'https' : 'http'
      const url = `${protocol}://${server.host}:${server.port}/api/auth/status`

      try {
        const result = await new Promise((resolve) => {
          uni.request({
            url,
            method: 'GET',
            timeout: 10000,
            success: (res) => {
              if (res.statusCode === 200) {
                resolve({ success: true, message: 'Connection successful!' })
              } else {
                resolve({ success: false, message: `Server returned status ${res.statusCode}` })
              }
            },
            fail: (err) => {
              resolve({ success: false, message: err.errMsg || 'Connection failed' })
            }
          })
        })

        this.testResult = result
      } finally {
        this.isTesting = false
      }
    },
    async testConnection() {
      if (!this.formData.host || !this.formData.port) {
        this.testResult = { success: false, message: 'Please enter host and port' }
        return
      }

      this.isTesting = true
      const protocol = this.formData.useHttps ? 'https' : 'http'
      const url = `${protocol}://${this.formData.host}:${this.formData.port}/api/auth/status`

      try {
        const result = await new Promise((resolve) => {
          uni.request({
            url,
            method: 'GET',
            timeout: 10000,
            success: (res) => {
              if (res.statusCode === 200) {
                resolve({ success: true, message: 'Connection successful!' })
              } else {
                resolve({ success: false, message: `Server returned status ${res.statusCode}` })
              }
            },
            fail: (err) => {
              resolve({ success: false, message: err.errMsg || 'Connection failed' })
            }
          })
        })

        this.testResult = result
      } finally {
        this.isTesting = false
      }
    },
    editServer(server) {
      this.editingServer = server
      this.formData = {
        name: server.name,
        host: server.host,
        port: server.port,
        useHttps: server.useHttps,
        isDefault: server.isDefault
      }
      this.showAddModal = true
    },
    confirmDelete(server) {
      this.deletingServer = server
    },
    doDelete() {
      if (this.deletingServer) {
        this.servers = this.servers.filter(s => s.id !== this.deletingServer.id)
        this.saveServers()
        this.deletingServer = null
      }
    },
    closeModal() {
      this.showAddModal = false
      this.editingServer = null
      this.formData = {
        name: '',
        host: '',
        port: 3001,
        useHttps: false,
        isDefault: false
      }
    },
    saveServer() {
      if (!this.formData.name.trim()) {
        uni.showToast({ title: 'Please enter a server name', icon: 'none' })
        return
      }
      if (!this.formData.host.trim()) {
        uni.showToast({ title: 'Please enter a host address', icon: 'none' })
        return
      }
      if (!this.formData.port || this.formData.port < 1 || this.formData.port > 65535) {
        uni.showToast({ title: 'Please enter a valid port (1-65535)', icon: 'none' })
        return
      }

      if (this.editingServer) {
        const index = this.servers.findIndex(s => s.id === this.editingServer.id)
        if (index !== -1) {
          this.servers[index] = {
            ...this.servers[index],
            name: this.formData.name.trim(),
            host: this.formData.host.trim(),
            port: this.formData.port,
            useHttps: this.formData.useHttps,
            isDefault: this.formData.isDefault
          }
        }
      } else {
        this.servers.push({
          id: Date.now().toString(),
          name: this.formData.name.trim(),
          host: this.formData.host.trim(),
          port: this.formData.port,
          useHttps: this.formData.useHttps,
          isDefault: this.formData.isDefault,
          lastConnected: Date.now()
        })
      }

      this.saveServers()
      this.closeModal()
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
  display: block;
  margin-bottom: 4px;
}

.subtitle {
  font-size: 14px;
  color: #71717a;
}

.section-header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #a1a1aa;
}

.add-btn {
  padding: 6px 12px;
}

.btn-text {
  color: inherit;
  font-size: 14px;
}

.server-list {
  margin-bottom: 20px;
}

.server-card {
  background-color: #1a1a2e;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
}

.server-info {
  margin-bottom: 12px;
}

.server-header {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-bottom: 4px;
}

.server-name {
  font-size: 16px;
  font-weight: 600;
  color: #e4e4e7;
  margin-right: 8px;
}

.default-badge {
  background-color: #8b5cf6;
  border-radius: 4px;
  padding: 2px 6px;
}

.badge-text {
  font-size: 10px;
  color: white;
  font-weight: 500;
}

.server-url {
  font-size: 13px;
  color: #71717a;
  font-family: monospace;
}

.server-last {
  font-size: 12px;
  color: #52525b;
  margin-top: 4px;
}

.server-actions {
  display: flex;
  flex-direction: row;
  gap: 8px;
}

.action-btn {
  background-color: #252542;
  border-radius: 6px;
  padding: 6px 12px;
}

.action-btn.danger {
  background-color: rgba(239, 68, 68, 0.2);
}

.action-btn.danger .action-text {
  color: #ef4444;
}

.action-text {
  font-size: 12px;
  color: #a1a1aa;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: #e4e4e7;
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 14px;
  color: #71717a;
  margin-bottom: 24px;
  text-align: center;
}

.add-server-btn {
  padding: 12px 32px;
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
  max-width: 400px;
  overflow: hidden;
}

.modal-content.small {
  max-width: 320px;
}

.modal-header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #252542;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #e4e4e7;
}

.modal-close {
  padding: 4px 8px;
}

.close-text {
  font-size: 24px;
  color: #71717a;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #252542;
}

/* Form Styles */
.form-group {
  margin-bottom: 16px;
}

.form-group.row {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
}

.form-label {
  font-size: 14px;
  color: #a1a1aa;
  margin-bottom: 6px;
  display: block;
}

.form-group.row .form-label {
  margin-bottom: 0;
}

/* Test Result */
.test-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.test-result.success .test-icon {
  color: #22c55e;
}

.test-result.error .test-icon {
  color: #ef4444;
}

.test-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.test-message {
  font-size: 14px;
  color: #a1a1aa;
  text-align: center;
}

.confirm-text {
  font-size: 14px;
  color: #a1a1aa;
  text-align: center;
}

/* Loading Overlay */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.loading-content {
  background-color: #1a1a2e;
  border-radius: 12px;
  padding: 24px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #3d3d5c;
  border-top-color: #8b5cf6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 14px;
  color: #a1a1aa;
}
</style>