import Gate from './Gate.tsx'
import GateSlot from './GateSlot.tsx'
import GateType, {type GateTypeValue} from './GateType.ts'

import {useState} from 'react'
import {DragDropProvider, DragOverlay} from '@dnd-kit/react'

function parseSlotId(id: string) {
    const [colText, rowText] = id.split('-')
    const row = Number.parseInt(rowText, 10)
    const col = Number.parseInt(colText, 10)

    if (Number.isNaN(row) || Number.isNaN(col)) return null

    return {row, col}
}

function parsePaletteGateType(id: string): GateTypeValue | null {
    if (!id.startsWith('palette-')) return null

    const gateType = id.slice('palette-'.length)
    if (Object.values(GateType).includes(gateType as GateTypeValue)) {
        return gateType as GateTypeValue
    }

    return null
}

function Circuit() {
    const [circuitWidth, setCircuitWidth] = useState<number>(2)
    const [circuitHeight, setCircuitHeight] = useState<number>(2)

    const [slots, setSlots] = useState<Array<Array<GateTypeValue | null>>>([[null, null], [null, null]])
    const [draggedGateType, setDraggedGateType] = useState<GateTypeValue | null>(null)
    const [draggedSourceSlot, setDraggedSourceSlot] = useState<{row: number, col: number} | null>(null)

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
                        const gateType = modifiedSlots[source.row][source.col]
                        if (!gateType) return previousSlots

                        setDraggedGateType(gateType)
                        setDraggedSourceSlot(source)
                        modifiedSlots[source.row][source.col] = null

                        return modifiedSlots
                    })
                }}

                onDragEnd={(event) => {
                    if (!draggedGateType) return

                    const restoreSourceGate = () => {
                        if (!draggedSourceSlot) return

                        setSlots((previousSlots) => {
                            const modifiedSlots = previousSlots.map((slotRow) => [...slotRow])
                            modifiedSlots[draggedSourceSlot.row][draggedSourceSlot.col] = draggedGateType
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
                        modifiedSlots[target.row][target.col] = draggedGateType
                        return modifiedSlots
                    })

                    setDraggedGateType(null)
                    setDraggedSourceSlot(null)
                }}
            >


                <div className='bg-gray-200 h-20 mb-5'>
                    <Gate id='palette-I' gateType={GateType.I}/>
                    <Gate id='palette-H' gateType={GateType.H}/>
                    <Gate id='palette-X' gateType={GateType.X}/>
                    <Gate id='palette-Y' gateType={GateType.Y}/>
                    <Gate id='palette-Z' gateType={GateType.Z}/>
                </div>

                <div className="inline-grid gap-2 justify-start content-start" style={{ gridTemplateColumns: `repeat(${circuitWidth}, minmax(0, 1fr))` }}>
                {Array.from({ length: circuitWidth }, (_, row) =>
                    Array.from({ length: circuitHeight }, (_, col) => {
                        const id = `${col}-${row}`
                        return (
                          <GateSlot key={id} id={id}>
                            {slots[row][col] ? (
                                <Gate
                                    id={id}
                                    gateType={slots[row][col]!}
                                    onDelete={() => {
                                        setSlots((previousSlots) => {
                                            const modifiedSlots = previousSlots.map((slotRow) => [...slotRow])
                                            modifiedSlots[row][col] = null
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
        </>
    )
}

export default Circuit
