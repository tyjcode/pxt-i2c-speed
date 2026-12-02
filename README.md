# pxt-i2c-speed

micro:bit V2 (MakeCode) の外部I2Cバス P19/P20 の速度設定と ADS1015 の高速アナログ入力用拡張機能。

for PXT/microbit

## インストール

MakeCode の「拡張機能」で次の URL を検索して追加する。

https://github.com/tyjcode/pxt-i2c-speed

既存プロジェクトでは拡張機能を更新し、必要に応じて再追加する。旧 API の i2cSpeed.setFrequency(khz) は変更していない。

## I2C速度設定

通常の設定（命令ブロック）:

```typescript
i2cSpeed.setSpeed(400)
```

設定結果を確認する場合（値ブロック）:

```typescript
let result = i2cSpeed.setFrequency(400)
```

100、250、400 kHz を指定できる。setSpeed() は戻り値なしで設定結果を確認しない。setFrequency() の戻り値は 0 = 成功、-1 = 不正な速度、-2 = V1非対応。シミュレーターはダミーの戻り値 0 を返す。外部I2Cバスの全機器に影響するため、各機器の対応速度・配線・プルアップ抵抗を確認する。CODAL のバス障害後の再初期化で100kHzに戻る場合がある。

## ADS1015

初期値はアドレス 0x48 (72)、3300 SPS、シングルショット、PGA ±4.096 V、変換待ち 400 us。入力電圧は電源電圧を超えないこと。ADS1115 用ではない。ADS1015 自体は速度設定を行わない。

```typescript
let result = i2cSpeed.setFrequency(400)
if (result == 0) {
    let a0 = ads1015.read(0)
    let a1 = ads1015.read(1)
    if (a0 != -9999 && a1 != -9999) {
        serial.writeValue("A0", a0)
        serial.writeValue("A1", a1)
    } else {
        serial.writeLine("I2C ERROR")
    }
}
```

| API | 内容 |
|---|---|
| ads1015.setI2CAddress(value) | アドレスを設定する命令ブロック。戻り値なし。不正値では元の設定を維持。 |
| ads1015.setAddress(value) | 7bit アドレス 72～75 を指定。成功 true、不正値 false（設定を維持）。初期値72なら省略可。 |
| ads1015.read(channel) | 0～3 の単発変換、符号付き12bit (-2048～2047)。シングルエンドは通常0～2047。書き込みエラー・不正チャンネルは -9999。 |
| ads1015.readAll() | A0～A3 を順次取得し配列を返す。同時サンプリングではない。各要素の -9999 を確認する。 |
| ads1015.toVoltage(value) | 値 × 0.002 V。-9999 はそのまま返す（電圧値ではない）。 |
| ads1015.checkConfig(channel) | 最後に変換したチャンネルの設定と OS ビットを確認。true = 一致。 |

### 4チャンネルの取得

```typescript
let values = ads1015.readAll()
let a0 = values[0]
let a1 = values[1]
let a2 = values[2]
let a3 = values[3]
```

ライントレースでは必要な2チャンネルのみ read() で取得すればよい。

### 注意

- 高速読み出しはバッファを再利用し、変換中に変換結果レジスタを指定する。設定確認は高速経路に含めない。
- MakeCode の i2cReadNumber は読み出しの通信エラーを返さない。そのため read() の戻り値が -9999 以外でも通信成功を保証しない。checkConfig() も全読み出しの検証にはならない。
- 同一 ADS1015 を複数の fiber / イベントから並行アクセスしないこと。速度・アドレス変更も読み出しの途中で実施しないこと。
- モーター停止時と駆動時の通信、センサー値の更新、電源ノイズを実機で検証すること。

## テストプログラム

main.ts は拡張機能の testFiles に登録され、通常の拡張機能利用時は実行されない。別の MakeCode プロジェクトに貼り付けて試験可能。

- 起動時・A：100kHz、B：400kHz、A+B：250kHz
- T0～T3、TOTAL、AVG10 はマイクロ秒
- 設定確認とUSB出力は測定区間外
- 検出可能な通信異常時は100kHzに戻す
- 旧テストの実測平均は100kHz: 4778us、250kHz: 2964us、400kHz: 2558us。新しい拡張機能版での実測値ではない。

0.1.0: ADS1015 API を追加。既存の速度変更実装は維持。MakeCode コンパイルと実機試験は未実施。

## 0.1.1

- i2cSpeed.setSpeed(khz) と ads1015.setI2CAddress(value) を追加。どちらも戻り値なしの命令ブロック。
- 既存の setFrequency()、setAddress() の戻り値・ブロックIDは維持。
- 読み出しアルゴリズム、C++実装、変換待ち時間は変更なし。
- 簡単な使用例:

```typescript
i2cSpeed.setSpeed(400)
ads1015.setI2CAddress(72)
let a0 = ads1015.read(0)
let a1 = ads1015.read(1)
```

命令ブロックでは設定エラーを受け取れない。設定の成否を確認する必要がある場合は従来の値ブロックを使用する。MakeCodeでのコンパイル、ブロック変換、実機動作は未検証。
