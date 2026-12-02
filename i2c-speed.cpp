#include "pxt.h"

using namespace pxt;

//% color=190 weight=80 block="I2C Speed"
namespace i2cSpeed {
    // Set external I2C speed in kHz; return 0 on success.
    //% blockId=i2c_speed_set_frequency block="I2C speed %khz kHz" khz.defl=400
    int setFrequency(int khz) {
#if MICROBIT_CODAL
        if (khz != 100 && khz != 250 && khz != 400) {
            return -1;
        }
        return uBit.i2c.setFrequency(khz * 1000);
#else
        // V1 is not supported by this extension.
        return -2;
#endif
    }
}
