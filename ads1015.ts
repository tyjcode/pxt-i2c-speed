//% color=155 weight=79 icon="\uf080" block="ADS1015"
namespace ads1015 {
    let address = 0x48
    let writeBuf = pins.createBuffer(3)
    writeBuf[0] = 0x01
    writeBuf[2] = 0xC3
    let pointerBuf = pins.createBuffer(1)
    pointerBuf[0] = 0x00
    let configPointer = pins.createBuffer(1)
    configPointer[0] = 0x01

    // I2Cアドレスを設定（戻り値なし）
    //% blockId=ads1015_fast_set_i2c_address block="Set ADS1015 address %value"
    //% value.min=72 value.max=75 value.defl=72 weight=75
    export function setI2CAddress(value: number): void {
        setAddress(value)
    }

    // I2Cアドレスを設定
    //% blockId=ads1015_fast_set_address block="ADS1015 address %value"
    //% value.min=72 value.max=75 value.defl=72 weight=70
    export function setAddress(value: number): boolean {
        if (value != 72 && value != 73 && value != 74 && value != 75) {
            return false
        }
        address = value
        return true
    }

    // 指定チャンネルのアナログ値を取得
    //% blockId=ads1015_fast_read block="ADS1015 read A%channel"
    //% channel.min=0 channel.max=3 channel.defl=0 weight=100
    export function read(channel: number): number {
        if (channel != 0 && channel != 1 && channel != 2 && channel != 3) {
            return -9999
        }

        // シングルショット、3300 SPS、±4.096V
        writeBuf[1] = 0xC3 | (channel << 4)
        if (pins.i2cWriteBuffer(address, writeBuf, false) != 0) {
            return -9999
        }

        let start = input.runningTimeMicros()
        // AD変換中に読み出しレジスタを指定
        if (pins.i2cWriteBuffer(address, pointerBuf, false) != 0) {
            return -9999
        }
        let wait = 400 - (input.runningTimeMicros() - start)
        if (wait > 0) {
            control.waitMicros(wait)
        }

        return pins.i2cReadNumber(address, NumberFormat.Int16BE, false) >> 4
    }

    // A0～A3を順番に取得
    //% blockId=ads1015_fast_read_all block="ADS1015 read all channels"
    //% weight=90
    export function readAll(): number[] {
        let a0 = read(0)
        let a1 = read(1)
        let a2 = read(2)
        let a3 = read(3)
        return [a0, a1, a2, a3]
    }

    // アナログ値から電圧に変換
    //% blockId=ads1015_fast_to_voltage block="ADS1015 value %value to voltage (V)"
    //% weight=80
    export function toVoltage(value: number): number {
        if (value == -9999) {
            return -9999
        }
        return value * 0.002
    }

    // 最後に指定したチャンネルの設定と変換完了を確認
    //% blockId=ads1015_fast_check_config block="ADS1015 check config A%channel"
    //% channel.min=0 channel.max=3 channel.defl=3 weight=60
    export function checkConfig(channel: number): boolean {
        if (channel != 0 && channel != 1 && channel != 2 && channel != 3) {
            return false
        }
        if (pins.i2cWriteBuffer(address, configPointer, false) != 0) {
            return false
        }
        return pins.i2cReadNumber(address, NumberFormat.UInt16BE, false) == (0xC3C3 | (channel << 12))
    }
}
