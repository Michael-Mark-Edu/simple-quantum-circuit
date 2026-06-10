import {useDroppable} from '@dnd-kit/react'

function GateSlot({id, children}: any) {
    const {ref} = useDroppable({
        id,
    });

    return (
        <div ref={ref} className='relative z-10 bg-gray-300 border-black border-2 w-20 h-20 box-border'>
            {children}
        </div>
    );
}

export default GateSlot
