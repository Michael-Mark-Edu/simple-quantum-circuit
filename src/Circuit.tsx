import Gate from './Gate.tsx'
import GateSlot from './GateSlot.tsx'
import GateType, {type GateTypeValue} from './GateType.ts'
import Matrix from './Matrix.ts'
import Complex from './Complex.ts'

import {useState, useEffect} from 'react'
import {DragDropProvider, DragOverlay} from '@dnd-kit/react'

function parseSlotId(id: string) {
    const [colText, rowText] = id.split('-')
    const row = Number.parseInt(rowText, 10)
    const col = Number.parseInt(colText, 10)

    if (Number.isNaN(row) || Number.isNaN(col)) return null

    return {col, row}
}

function parsePaletteGateType(id: string): GateTypeValue | null {
    if (!id.startsWith('palette-')) return null

    const gateType = id.slice('palette-'.length)
    if (Object.values(GateType).includes(gateType as GateTypeValue)) {
        return gateType as GateTypeValue
    }

    return null
}

function makeZeroState() {
    return new Matrix([[new Complex(1, 0), new Complex(0, 0)]])
}

function makeOneState() {
    return new Matrix([[new Complex(0, 0), new Complex(1, 0)]])
}

function makePlusState() {
    const scale = new Complex(Math.SQRT1_2, 0)
    return new Matrix([[new Complex(1, 0), new Complex(1, 0)]]).ScalarMult(scale)
}

function makeMinusState() {
    const scale = new Complex(Math.SQRT1_2, 0)
    return new Matrix([[new Complex(1, 0), new Complex(-1, 0)]]).ScalarMult(scale)
}

function makeIState() {
    const scale = new Complex(Math.SQRT1_2, 0)
    return new Matrix([[new Complex(1, 0), new Complex(0, 1)]]).ScalarMult(scale)
}

function makeMinusIState() {
    const scale = new Complex(Math.SQRT1_2, 0)
    return new Matrix([[new Complex(1, 0), new Complex(0, -1)]]).ScalarMult(scale)
}

function makePauliFractionalRoot(pauli: 'X' | 'Y' | 'Z', omega: Complex) {
    const alpha = new Complex((1 + omega.re) / 2, omega.im / 2)
    const beta = new Complex((1 - omega.re) / 2, -omega.im / 2)

    switch (pauli) {
        case 'X':
            return new Matrix([
                [alpha, beta],
                [beta, alpha],
            ])
        case 'Y':
            return new Matrix([
                [alpha, new Complex(0, 1).Mult(beta)],
                [new Complex(0, -1).Mult(beta), alpha],
            ])
        case 'Z':
            return new Matrix([
                [new Complex(1, 0), new Complex(0, 0)],
                [new Complex(0, 0), omega],
            ])
    }
}

const INITIAL_STATE_PRESETS = [
    [
        {label: '∣0❭', makeState: makeZeroState},
        {label: '∣1❭', makeState: makeOneState},
    ],
    [
        {label: '∣+❭', makeState: makePlusState},
        {label: '∣-❭', makeState: makeMinusState},
    ],
    [
        {label: '∣i❭', makeState: makeIState},
        {label: '∣-i❭', makeState: makeMinusIState},
    ],
]

function calculateState(startState: Array<Matrix>, slots: Array<Array<GateTypeValue | null>>): Matrix {
    let state: Matrix = new Matrix([[new Complex(1, 0)]])
    const reversed = [...startState].reverse()

    for (let i = 0; i < startState.length; i++) {
        let qubit = reversed[i]
        state = state.TensorProduct(qubit)
    }

    for (let col = 0; col < slots.length; col++) {
        let operation: Matrix = new Matrix([[new Complex(1, 0)]])
        let controls: Array<number> = []
        for (let row = slots[col].length - 1; row >= 0; row--) {
            const gateType = slots[col][row]
            let gate: Matrix

            switch (gateType) {
                case 'H':
                    gate = new Matrix([
                        [new Complex(1, 0), new Complex(1, 0)],
                        [new Complex(1, 0), new Complex(-1, 0)]
                    ]).ScalarMult(new Complex(Math.SQRT1_2, 0))
                    break
                case 'X':
                    gate = new Matrix([
                        [new Complex(0, 0), new Complex(1, 0)],
                        [new Complex(1, 0), new Complex(0, 0)]
                    ])
                    break
                case 'Y':
                    gate = new Matrix([
                        [new Complex(0, 0), new Complex(0, 1)],
                        [new Complex(0, -1), new Complex(0, 0)]
                    ])
                    break
                case 'Z':
                    gate = new Matrix([
                        [new Complex(1, 0), new Complex(0, 0)],
                        [new Complex(0, 0), new Complex(-1, 0)]
                    ])
                    break
                case 'X 1/2':
                    gate = makePauliFractionalRoot('X', new Complex(0, 1))
                    break
                case 'Y 1/2':
                    gate = makePauliFractionalRoot('Y', new Complex(0, 1))
                    break
                case 'S':
                    gate = makePauliFractionalRoot('Z', new Complex(0, 1))
                    break
                case 'X 1/4':
                    gate = makePauliFractionalRoot('X', new Complex(Math.SQRT1_2, Math.SQRT1_2))
                    break
                case 'Y 1/4':
                    gate = makePauliFractionalRoot('Y', new Complex(Math.SQRT1_2, Math.SQRT1_2))
                    break
                case 'T':
                    gate = makePauliFractionalRoot('Z', new Complex(Math.SQRT1_2, Math.SQRT1_2))
                    break
                default:
                    gate = new Matrix([
                        [new Complex(1, 0), new Complex(0, 0)],
                        [new Complex(0, 0), new Complex(1, 0)]
                    ])
                    break
            }

            if (gateType === '•') {
                controls.push(Math.pow(2, row))
            }

            operation = operation.TensorProduct(gate)
        }

        const controlMask = controls.reduce((mask, control) => mask | control, 0)

        for (let basis = 0; basis < operation.Width(); basis++) {
            if ((basis & controlMask) !== controlMask) {
                for (let row = 0; row < operation.Height(); row++) {
                    operation.data[basis][row] = new Complex(0, 0)
                }
                operation.data[basis][basis] = new Complex(1, 0)
            }
        }

        state = operation.Mult(state)
    }

    return state
}

function Circuit() {
    const [circuitWidth, setCircuitWidth] = useState<number>(2)
    const [circuitHeight, setCircuitHeight] = useState<number>(2)

    const [slots, setSlots] = useState<Array<Array<GateTypeValue | null>>>([[null, null], [null, null]])
    const [draggedGateType, setDraggedGateType] = useState<GateTypeValue | null>(null)
    const [draggedSourceSlot, setDraggedSourceSlot] = useState<{row: number, col: number} | null>(null)

    const [startState, setStartState] = useState<Array<Matrix>>([
        makeZeroState(),
        makeZeroState(),
    ])
    const [endState, setEndState] = useState<Matrix>(
        new Matrix([[new Complex(1, 0), new Complex(0, 0), new Complex(0, 0), new Complex(0, 0)]]),
    )

    useEffect(() => {
        let tempSlots = slots.map(row => [...row])

        while (tempSlots.length > circuitWidth) tempSlots.pop()
        while (tempSlots.length < circuitWidth) {
            let tempArray = Array.from({ length: circuitHeight }, () => null)
            tempSlots.push(tempArray)
        }

        for (let i = 0; i < tempSlots.length; i++) {
            let col = tempSlots[i]
            while (col.length > circuitHeight) col.pop()
            while (col.length < circuitHeight) col.push(null)
        }

        setSlots(tempSlots)
    }, [circuitWidth, circuitHeight])

    useEffect(() => {
        setStartState(previousStates => {
            const nextStates = previousStates.slice(0, circuitHeight)

            while (nextStates.length < circuitHeight) {
                nextStates.push(makeZeroState())
            }

            return nextStates
        })
    }, [circuitHeight])

    useEffect(() => {
        const state = calculateState(startState, slots)
        setEndState(state)
    }, [startState, slots])

    return (
        <>
            <DragDropProvider
                onDragStart={(event) => {
                    const id = event.operation.source?.id?.toString()
                    if (!id) return

                    const paletteGateType = parsePaletteGateType(id)
                    if (paletteGateType) {
                        setDraggedGateType(paletteGateType)
                        setDraggedSourceSlot(null)
                        return
                    }

                    const source = parseSlotId(id)
                    if (!source) return

                    setSlots((previousSlots) => {
                        const modifiedSlots = previousSlots.map((slotRow) => [...slotRow])
                        const gateType = modifiedSlots[source.col][source.row]
                        if (!gateType) return previousSlots

                        setDraggedGateType(gateType)
                        setDraggedSourceSlot(source)
                        modifiedSlots[source.col][source.row] = null

                        return modifiedSlots
                    })
                }}

                onDragEnd={(event) => {
                    if (!draggedGateType) return

                    const restoreSourceGate = () => {
                        if (!draggedSourceSlot) return

                        setSlots((previousSlots) => {
                            const modifiedSlots = previousSlots.map((slotRow) => [...slotRow])
                            modifiedSlots[draggedSourceSlot.col][draggedSourceSlot.row] = draggedGateType
                            return modifiedSlots
                        })
                    }

                    if (event.canceled) {
                        restoreSourceGate()
                        setDraggedGateType(null)
                        setDraggedSourceSlot(null)
                        return
                    }

                    const targetId = event.operation.target?.id?.toString()
                    const target = targetId ? parseSlotId(targetId) : null

                    if (!target) {
                        restoreSourceGate()
                        setDraggedGateType(null)
                        setDraggedSourceSlot(null)
                        return
                    }

                    setSlots((previousSlots) => {
                        const modifiedSlots = previousSlots.map((slotRow) => [...slotRow])
                        modifiedSlots[target.col][target.row] = draggedGateType
                        return modifiedSlots
                    })

                    setDraggedGateType(null)
                    setDraggedSourceSlot(null)
                }}
            >

                <div>
                    <label>
                        # Qubits: <input className='w-10 bg-gray-300' type='number' value={circuitHeight} min='1'
                        onChange={e => {
                            setCircuitHeight(parseInt(e.target.value))
                        }} />
                    </label>
                    <label>
                        Circuit Length: <input className='w-10 bg-gray-300' type='number' value={circuitWidth} min='1'
                        onChange={e => {
                            setCircuitWidth(parseInt(e.target.value))
                        }} />
                    </label>
                </div>

                <div className='bg-gray-200 h-20 mb-5'>
                    <Gate id='palette-I' gateType={GateType.I}/>
                    <Gate id='palette-H' gateType={GateType.H}/>
                    <Gate id='palette-X' gateType={GateType.X}/>
                    <Gate id='palette-Y' gateType={GateType.Y}/>
                    <Gate id='palette-Z' gateType={GateType.Z}/>
                    <Gate id='palette-X 1/2' gateType={GateType.X2}/>
                    <Gate id='palette-Y 1/2' gateType={GateType.Y2}/>
                    <Gate id='palette-S' gateType={GateType.Z2}/>
                    <Gate id='palette-X 1/4' gateType={GateType.X4}/>
                    <Gate id='palette-Y 1/4' gateType={GateType.Y4}/>
                    <Gate id='palette-T' gateType={GateType.Z4}/>
                    <Gate id='palette-•' gateType={GateType.Control}/>
                </div>

                <div className='flex items-start gap-2'>
                    <div className='flex flex-col gap-2'>
                        {Array.from({ length: circuitHeight }, (_, row) => (
                            <div key={row} className='h-20 grid grid-cols-3 gap-1 items-center'>
                                {INITIAL_STATE_PRESETS.map((pair) => (
                                    <div key={pair[0].label} className='flex flex-col gap-1'>
                                        {pair.map(({label, makeState}) => {
                                            const isSelected = startState[row]?.toString() === makeState().toString()

                                            return (
                                                <button
                                                    key={label}
                                                    className={`px-2 py-1 text-sm border ${isSelected ? 'bg-gray-600 text-white border-gray-700' : 'bg-gray-300 border-gray-400'}`}
                                                    onClick={() => {
                                                        setStartState(previousStates => {
                                                            const nextStates = [...previousStates]
                                                            nextStates[row] = makeState()
                                                            return nextStates
                                                        })
                                                    }}
                                                >
                                                    {label}
                                                </button>
                                            )
                                        })}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>

                    <div className='flex flex-col gap-2 justify-start content-start'>
                        {Array.from({ length: circuitHeight }, (_, row) => (
                            <div key={row} className='relative inline-grid gap-2 items-center' style={{ gridTemplateColumns: `repeat(${circuitWidth}, minmax(0, 1fr))` }}>
                                <div
                                    aria-hidden='true'
                                    className='pointer-events-none absolute top-1/2 z-0 h-0.5 -translate-y-1/2 bg-black/100'
                                    style={{left: '-0.5rem', right: '-0.5rem'}}
                                />
                                {Array.from({ length: circuitWidth }, (_, col) => {
                                    const id = `${col}-${row}`
                                    const slot = slots[col]?.[row] ?? null
                                    return (
                                        <GateSlot key={id} id={id}>
                                            {slot ? (
                                                <Gate
                                                    id={id}
                                                    gateType={slot}
                                                    onDelete={() => {
                                                        setSlots((previousSlots) => {
                                                            const modifiedSlots = previousSlots.map((slotRow) => [...slotRow])
                                                            modifiedSlots[col][row] = null
                                                            return modifiedSlots
                                                        })
                                                    }}
                                                />
                                            ) : null}
                                        </GateSlot>
                                    )
                                })}
                            </div>
                        ))}
                    </div>
                </div>

                <DragOverlay>
                    {draggedGateType ? <button className='text-2xl bg-white border-black border-2 mr-2 w-20 h-20 box-border pointer-events-none'>{draggedGateType}</button> : null}
                </DragOverlay>

            </DragDropProvider>

            {endState.data.map(col => {
                let i = 0
                return col.map(cell =>
                    <p key={i}>|{(i++).toString(2).padStart(circuitHeight, '0')}&gt;:&nbsp;
                        {cell.toString(4)} ({(cell.SquareMagnitude() * 100).toFixed(2)}%)</p>
                )
            })}
        </>
    )
}

export default Circuit
