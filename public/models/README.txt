Drop Cactus Compute WebAssembly runtime and quantized model weights into this directory to switch from Simulated Demo Engine Mode to Live WASM Mode automatically:

- cactus.js       (WebAssembly JS glue loader)
- cactus.wasm     (~1.2 MB SIMD runtime kernel)
- mirage.cact     (~21.6 MB on-device vision, segmentation & OCR model)
- whistle.cact    (~16.9 MB offline speech-to-text model)
- needle3.cact    (~29.0 MB on-device function calling & tool routing model)

The Service Worker automatically caches /models/* with a CacheFirst strategy for 100% offline use.
