const fs = require('fs');
const path = require('path');

const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  filenameHashing: true,
  transpileDependencies: true,
  // devServer: {
  //   https: {
  //     key: fs.readFileSync(path.resolve(__dirname, 'archents-integrations-privateKey.key')),
  //     cert: fs.readFileSync(path.resolve(__dirname, 'archents-integrations.crt')),
  //   },
  // },
  chainWebpack: (config) => {
    config.module
      // .rule('pdf')
      // .test(/\.(pdf)(\?.*)?$/)
      .rule('files')
      .test(/\.(pdf|xlsx)(\?.*)?$/)
      .use('file-loader')
      .loader('file-loader')
      //.options({
        //name: 'assets/[name].[hash:8].[ext]'
      //});
      // Rule for copying assets
    // config.module
    // .rule('images')
    // .test(/\.(png|jpe?g|gif|svg)$/i)
    // .use('file-loader')
    // .loader('file-loader')
    
  },
  
})
