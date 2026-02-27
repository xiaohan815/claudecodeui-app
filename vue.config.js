module.exports = {
    transpileDependencies: [],
    configureWebpack: {
        devServer: {
            port: 8080,
            disableHostCheck: true,
            historyApiFallback: {
                index: '/index.html',
                rewrites: [
                    { from: /^\/$/, to: '/#/pages/index/index' }
                ]
            }
        }
    }
}