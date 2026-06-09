import GateType, {type GateTypeValue} from './GateType'

import {useDraggable} from '@dnd-kit/react'

function Gate({id, gateType}: {id: string, gateType: GateTypeValue}) {

    const {ref} = useDraggable({
        id,
    })

    return (
        <button ref={ref} className='bg-gray-500 w-20 h-20'>
            {gateType}
        </button>
    )
}

export default Gate
