module.exports = {
  webpack: {
    configure: {
      resolve: {
        fallback: {
          "stream": require.resolve("stream-browserify"),
          "url": require.resolve("url"),
          "http": require.resolve("stream-http"),
          "https": require.resolve("https-browserify"),
          "assert": require.resolve("assert"),
          "util": false,
          "crypto": false
        }
      }
    }
  }
} 