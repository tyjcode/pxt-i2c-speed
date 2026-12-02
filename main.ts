// 初期設定
let requestedSpeed = 100
let currentSpeed = 0
let totalSum = 0
let sampleCount = 0

ads1015.setI2CAddress(72)
serial.redirectToUSB()
serial.setBaudRate(BaudRate.BaudRate115200)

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

// I2C通信速度を変更
function changeSpeed(): boolean {
    if (requestedSpeed != currentSpeed) {
        let speed = requestedSpeed
        let result = i2cSpeed.setFrequency(speed)
        if (result != 0) {
            serial.writeLine("SPEED ERROR=" + result)
            requestedSpeed = 100
            currentSpeed = 0
            return false
        }
        currentSpeed = speed
        totalSum = 0
        sampleCount = 0
        serial.writeLine("I2C=" + currentSpeed + "kHz")
    }
    return true
}

// 4チャンネルの取得時間を測定
function measureDirect(): boolean {
    let t0 = input.runningTimeMicros()
    let a0 = ads1015.read(0)
    let t1 = input.runningTimeMicros()
    let a1 = ads1015.read(1)
    let t2 = input.runningTimeMicros()
    let a2 = ads1015.read(2)
    let t3 = input.runningTimeMicros()
    let a3 = ads1015.read(3)
    let t4 = input.runningTimeMicros()

    // 設定確認は計測区間外
    if (a0 == -9999 || a1 == -9999 || a2 == -9999 || a3 == -9999 || !ads1015.checkConfig(3)) {
        return false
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
    return true
}

// メインループ
basic.forever(function () {
    if (!changeSpeed()) {
        basic.pause(500)
        return
    }
    if (!measureDirect()) {
        serial.writeLine("I2C ERROR at " + currentSpeed + "kHz")
        requestedSpeed = 100
        currentSpeed = 0
    }
    basic.pause(500)
})
