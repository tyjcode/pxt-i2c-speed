//% color=190 weight=80 block="I2C Speed"
namespace i2cSpeed {
    // I2C通信速度を設定（戻り値なし）
    //% blockId=i2c_speed_set_speed
    //% block="Set I2C speed %khz kHz"
    //% khz.defl=400 weight=100
    export function setSpeed(khz: number): void {
        setFrequency(khz)
    }

    //% blockId=i2c_speed_set_frequency
    //% block="I2C speed %khz kHz"
    //% khz.defl=400 weight=80
    //% shim=i2cSpeed::setFrequency
    export function setFrequency(khz: number): number {
        return 0
    }
}
