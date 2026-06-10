const GateType = {
    I: "I",
    H: "H",
    X: "X",
    Y: "Y",
    Z: "Z",
    X2: "X 1/2",
    Y2: "Y 1/2",
    Z2: "S",
    X4: "X 1/4",
    Y4: "Y 1/4",
    Z4: "T",
    Control: "•"
}

export type GateTypeValue = (typeof GateType)[keyof typeof GateType]

export default GateType
