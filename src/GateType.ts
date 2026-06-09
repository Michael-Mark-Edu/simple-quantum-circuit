const GateType = {
    I: "I",
    H: "H"
}

export type GateTypeValue = (typeof GateType)[keyof typeof GateType]

export default GateType
