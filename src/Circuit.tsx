import Complex from './Complex.ts'
import Matrix from './Matrix.ts'
import Gate from './Gate.tsx'
import GateSlot from './GateSlot.tsx'

import {useState} from 'react'
import {DragDropProvider} from '@dnd-kit/react'

function Circuit() {
    const [isDropped, setIsDropped] = useState(false);

    // let state = new Matrix([
    //     [new Complex(0, 0), new Complex(1, 0)]
    // ])
    //
    // let hadamard = new Matrix([
    //     [new Complex(1, 0), new Complex(1, 0)],
    //     [new Complex(1, 0), new Complex(-1, 0)]
    // ]).ScalarMult(new Complex(1 / Math.SQRT2, 0))
    //
    // state = hadamard.Mult(state)

    return (
        <>
            <DragDropProvider
                onDragEnd={(event) => {
                    if (event.canceled) return;
                    const {target} = event.operation;
                    setIsDropped(target?.id === 'droppable');
                }}
            >
                {!isDropped && <Gate />}
                <GateSlot id='droppable'>
                    {isDropped && <Gate />}
                </GateSlot>
            </DragDropProvider>
        </>
    )
}

export default Circuit
