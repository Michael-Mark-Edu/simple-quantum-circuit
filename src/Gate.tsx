import GateType, {type GateTypeValue} from './GateType'

import {useDraggable} from '@dnd-kit/react'

function Gate({id, gateType, onDelete}: {id: string, gateType: GateTypeValue, onDelete?: () => void}) {

    const {ref} = useDraggable({
        id,
    })

    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault()
        onDelete?.()
    }

    return (
        <button ref={ref} className='bg-gray-500 w-20 h-20' onContextMenu={handleContextMenu}>
            {gateType}
        </button>
    )
}

export default Gate
