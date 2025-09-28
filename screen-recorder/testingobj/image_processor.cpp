// image_processor.cpp

#include <cstdint>

extern "C"
{

    void applyGrayscaleFilter(uint8_t *data, int width, int height)
    {
        int size = width * height * 4; // RGBA format
        if (data == nullptr || width <= 0 || height <= 0 || size <= 0)
        {
            // Handle invalid input
            return;
        }
        for (int i = 0; i < size; i += 4)
        {
            uint8_t r = data[i];
            uint8_t g = data[i + 1];
            uint8_t b = data[i + 2];
            uint8_t gray = static_cast<uint8_t>(0.299 * r + 0.587 * g + 0.114 * b);
            data[i] = gray;
            data[i + 1] = gray;
            data[i + 2] = gray;
        }
    }
}
// emcc image_processor.cpp -o image_processor.js -s WASM=1 -s EXPORTED_FUNCTIONS='["_applyGrayscaleFilter", "_malloc", "_free"]' -s EXPORTED_RUNTIME_METHODS='["ccall", "cwrap", "malloc", "free"]'
