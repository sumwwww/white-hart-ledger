/* Capacitor 打包配置（M3 阶段执行 npm i @capacitor/core @capacitor/android @capacitor/filesystem @capacitor/preferences 后直接生效） */
export default {
  appId: 'com.whitehart.ledger',
  appName: '白鹿账簿',
  webDir: 'dist',
  android: {
    backgroundColor: '#0e1319',
    allowMixedContent: false
  },
  server: {
    androidScheme: 'https'
  }
};
