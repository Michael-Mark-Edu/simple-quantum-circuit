import {useDraggable} from '@dnd-kit/react'

function Gate() {
    const {ref} = useDraggable({
        id: 'draggable',
    })

    return (
        <button ref={ref} className='bg-gray-500 w-20 h-20'>
            H
        </button>
    )
}

export default Gate
