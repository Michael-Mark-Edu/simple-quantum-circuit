import Complex from './Complex.ts'
import Matrix from './Matrix.ts'
import Gate from './Gate.tsx'
import GateSlot from './GateSlot.tsx'

import {useState, useEffect} from 'react'
import {DragDropProvider} from '@dnd-kit/react'

enum GateType {
    I,
    H
}

function Circuit() {
    const [circuitWidth, setCircuitWidth] = useState<number>(2)
    const [circuitHeight, setCircuitHeight] = useState<number>(2)

    const [slots, setSlots] = useState<Array<Array<GateType>>>([[]])
    const [target, setTarget] = useState()

    return (
        <>
            <DragDropProvider
                onDragEnd={(event) => {
                    if (event.canceled) return
                    setTarget(event.operation.target?.id)
                }}
            >

                {!target ? <Gate /> : null}

                <div className="inline-grid gap-2 justify-start content-start" style={{ gridTemplateColumns: `repeat(${circuitWidth}, minmax(0, 1fr))` }}>
                {Array.from({ length: circuitWidth }, (_, row) =>
                    Array.from({ length: circuitHeight }, (_, col) => {
                        const id = `${col}-${row}`
                        return (
                          <GateSlot key={id} id={id}>
                            {target === id ? <Gate /> : ''}
                          </GateSlot>
                        )
                    })
                )}
                </div>

            </DragDropProvider>
        </>
    )
}

export default Circuit
