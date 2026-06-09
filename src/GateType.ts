const GateType = {
    I: "I",
    H: "H",
    X: "X",
    Y: "Y",
    Z: "Z"
}

export type GateTypeValue = (typeof GateType)[keyof typeof GateType]

export default GateType
