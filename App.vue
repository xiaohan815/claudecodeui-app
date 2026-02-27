<script>
export default {
    onLaunch() {
        console.log('App Launch')
        // Initialize servers
        this.loadServers()
    },
    onShow() {
        console.log('App Show')
    },
    onHide() {
        console.log('App Hide')
    },
    methods: {
        loadServers() {
            // Can be used to load any initial data
            console.log('Loading app data')
        }
    }
}
</script>

<style>
/* Global Styles - Dark Theme */
page {
  background-color: #0f0f1a;
  color: #e4e4e7;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  height: 100%;
  overflow: hidden;
}

/* Fix for H5 mode - prevent double scrollbars */
/* #ifdef H5 */
html, body {
  height: 100%;
  overflow: hidden;
}

/* uni-app H5 wrapper */
uni-page-body {
  height: 100%;
  overflow: hidden;
}

/* Page container in H5 */
.uni-page-wrapper {
  height: 100%;
  overflow: hidden;
}
/* #endif */

/* Common Utilities */
.text-primary {
  color: #8b5cf6;
}

.text-secondary {
  color: #a1a1aa;
}

.text-success {
  color: #22c55e;
}

.text-error {
  color: #ef4444;
}

.bg-primary {
  background-color: #8b5cf6;
}

.bg-surface {
  background-color: #1a1a2e;
}

.bg-surface-light {
  background-color: #252542;
}

/* Card Styles */
.card {
  background-color: #1a1a2e;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
}

/* Button Styles */
.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
}

.btn-primary {
  background-color: #8b5cf6;
  color: white;
}

.btn-primary:active {
  background-color: #7c3aed;
}

.btn-secondary {
  background-color: #252542;
  color: #e4e4e7;
}

.btn-secondary:active {
  background-color: #3d3d5c;
}

.btn-danger {
  background-color: #ef4444;
  color: white;
}

.btn-danger:active {
  background-color: #dc2626;
}

.btn-ghost {
  background-color: transparent;
  color: #a1a1aa;
}

.btn-ghost:active {
  background-color: rgba(255, 255, 255, 0.1);
}

/* Input Styles */
.input {
  background-color: #252542;
  border: 1px solid #3d3d5c;
  border-radius: 8px;
  padding: 12px 16px;
  color: #e4e4e7;
  font-size: 14px;
}

.input:focus {
  border-color: #8b5cf6;
  outline: none;
}

/* Divider */
.divider {
  height: 1px;
  background-color: #3d3d5c;
  margin: 16px 0;
}
</style>