import {useDraggable} from '@dnd-kit/react'

function Gate() {
    const {ref} = useDraggable({
        id: 'draggable',
    })

    return (
        <button ref={ref}>
            H
        </button>
    )
}

export default Gate
