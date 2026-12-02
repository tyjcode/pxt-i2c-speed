// 指定チャンネルのアナログ値を取得
function readADS(channel: number) {
    writeBuf[1] = 0xC3 | (channel << 4)
    if (pins.i2cWriteBuffer(ADS_ADDRESS, writeBuf, false) != 0) {
        return -9999
    }

    let start = input.runningTimeMicros()
    if (pins.i2cWriteBuffer(ADS_ADDRESS, pointerBuf, false) != 0) {
        return -9999
    }
    let wait = ADS_WAIT - (input.runningTimeMicros() - start)
    if (wait > 0) {
        control.waitMicros(wait)
    }

    return pins.i2cReadNumber(
        ADS_ADDRESS, NumberFormat.Int16BE, false
    ) >> 4
}

// 最後に設定したA3のレジスタを確認（時間測定の対象外）
function checkConfig() {
    if (pins.i2cWriteBuffer(ADS_ADDRESS, configPointer, false) != 0) {
        return false
    }
    return pins.i2cReadNumber(
        ADS_ADDRESS, NumberFormat.UInt16BE, false
    ) == 0xF3C3
}

// A：100kHz
input.onButtonPressed(Button.A, function () {
    requestedSpeed = 100
})

// B：400kHz
input.onButtonPressed(Button.B, function () {
    requestedSpeed = 400
})

// A+B：250kHz
input.onButtonPressed(Button.AB, function () {
    requestedSpeed = 250
})

// 初期設定
let ADS_ADDRESS = 0x48
let ADS_WAIT = 400
let requestedSpeed = 100
let currentSpeed = 0
let totalSum = 0
let sampleCount = 0
let writeBuf = pins.createBuffer(3)
writeBuf[0] = 0x01
writeBuf[1] = 0xC3
writeBuf[2] = 0xC3
let pointerBuf = pins.createBuffer(1)
pointerBuf[0] = 0x00
let configPointer = pins.createBuffer(1)
configPointer[0] = 0x01

serial.redirectToUSB()
serial.setBaudRate(BaudRate.BaudRate115200)

// メインループ
basic.forever(function () {
    // 通信していないときだけ速度を変更
    if (requestedSpeed != currentSpeed) {
        let speed = requestedSpeed
        let result = i2cSpeed.setFrequency(speed)
        if (result != 0) {
            serial.writeLine("SPEED ERROR=" + result)
            requestedSpeed = 100
            currentSpeed = 0
            basic.pause(500)
            return
        }
        currentSpeed = speed
        totalSum = 0
        sampleCount = 0
        serial.writeLine("I2C=" + currentSpeed + "kHz")
    }

    let t0 = input.runningTimeMicros()
    let a0 = readADS(0)
    let t1 = input.runningTimeMicros()
    let a1 = readADS(1)
    let t2 = input.runningTimeMicros()
    let a2 = readADS(2)
    let t3 = input.runningTimeMicros()
    let a3 = readADS(3)
    let t4 = input.runningTimeMicros()

    // 通信異常時は100kHzに戻す
    if (a0 == -9999 || a1 == -9999 || a2 == -9999 || a3 == -9999 || !checkConfig()) {
        serial.writeLine("I2C ERROR at " + currentSpeed + "kHz")
        requestedSpeed = 100
        currentSpeed = 0
        basic.pause(500)
        return
    }

    let total = t4 - t0
    totalSum += total
    sampleCount += 1

    serial.writeLine("A0=" + a0 + ",A1=" + a1 + ",A2=" + a2 + ",A3=" + a3)
    serial.writeLine("I2C=" + currentSpeed + ",T0=" + (t1 - t0) +
        ",T1=" + (t2 - t1) + ",T2=" + (t3 - t2) + ",T3=" + (t4 - t3) +
        ",TOTAL=" + total + "us")

    if (sampleCount == 10) {
        serial.writeLine("I2C=" + currentSpeed + ",AVG10=" + Math.round(totalSum / sampleCount) + "us")
        totalSum = 0
        sampleCount = 0
    }
    basic.pause(500)
})
