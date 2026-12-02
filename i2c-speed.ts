//% color=190 weight=80 block="I2C Speed"
namespace i2cSpeed {
    //% blockId=i2c_speed_set_frequency
    //% block="I2C speed %khz kHz"
    //% khz.defl=400
    //% shim=i2cSpeed::setFrequency
    export function setFrequency(khz: number): number {
        return 0
    }
}
