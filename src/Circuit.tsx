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

function calculateState(startState: Array<Matrix>, slots: Array<Array<GateTypeValue | null>>): Matrix {
    let state: Matrix = new Matrix([[new Complex(1, 0)]])
    const reversed = startState.reverse()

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
        new Matrix([[new Complex(1, 0), new Complex(0, 0)]]),
        new Matrix([[new Complex(1, 0), new Complex(0, 0)]]),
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

            let qubits = Array.from({ length: circuitHeight }, () => new Matrix([[new Complex(1, 0), new Complex(0, 0)]]))
            setStartState(qubits)
        }

        setSlots(tempSlots)
    }, [circuitWidth, circuitHeight])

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
                    <Gate id='palette-•' gateType={GateType.Control}/>
                </div>

                <div className="inline-grid gap-2 justify-start content-start" style={{ gridTemplateColumns: `repeat(${circuitWidth}, minmax(0, 1fr))` }}>
                {Array.from({ length: slots[0]?.length ?? 0 }, (_, row) =>
                    Array.from({ length: slots.length }, (_, col) => {
                        const id = `${col}-${row}`
                        return (
                          <GateSlot key={id} id={id}>
                            {slots[col][row] ? (
                                <Gate
                                    id={id}
                                    gateType={slots[col][row]!}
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
                    })
                )}
                </div>

                <DragOverlay>
                    {draggedGateType ? <button className='bg-gray-500 w-20 h-20 pointer-events-none'>{draggedGateType}</button> : null}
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
