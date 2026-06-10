import {type GateTypeValue} from './GateType'

import {useDraggable} from '@dnd-kit/react'

function Gate({id, gateType, onDelete}: {id: string, gateType: GateTypeValue, onDelete?: () => void}) {

    const {ref} = useDraggable({
        id,
    })

    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault()
        onDelete?.()
    }

    const isPlacedGate = Boolean(onDelete)

    return (
        <button
            ref={ref}
            className={isPlacedGate
                ? 'text-2xl bg-white border-0 w-full h-full box-border'
                : 'text-2xl bg-white border-black border-2 mr-2 w-20 h-20 box-border'}
            onContextMenu={handleContextMenu}
        >
            {gateType}
        </button>
    )
}

export default Gate
