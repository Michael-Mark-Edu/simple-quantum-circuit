import {useDroppable} from '@dnd-kit/react'

function GateSlot({id, children}: any) {
    const {ref} = useDroppable({
        id,
    });

    return (
        <div ref={ref} className='bg-gray-300 w-20 h-20'>
            {children}
        </div>
    );
}

export default GateSlot

