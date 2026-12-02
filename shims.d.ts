//% color=190 weight=80 block="I2C Speed"
declare namespace i2cSpeed {
    //% blockId=i2c_speed_set_frequency block="I2C speed %khz kHz" khz.defl=400
    //% shim=i2cSpeed::setFrequency
    function setFrequency(khz: int32): int32;
}
