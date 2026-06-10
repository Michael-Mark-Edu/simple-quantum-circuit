const GateType = {
    I: "I",
    H: "H",
    X: "X",
    Y: "Y",
    Z: "Z",
    Control: "•"
}

export type GateTypeValue = (typeof GateType)[keyof typeof GateType]

export default GateType
