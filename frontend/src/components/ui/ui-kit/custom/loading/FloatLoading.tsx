import { FC } from 'react'
import { Loading } from './loading'

const FloatLoading: FC = () => {
    return (
        <>
            <div className='fixed z-[99998] inset-0 flex items-center justify-center bg-additional-700 opacity-20'></div>

            <div className='fixed z-[99999] inset-0 flex items-center justify-center bg-transparent'>
                <div className='absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-additional-100 p-4 rounded-2xl shadow-lg'>
                    <div className='w-full h-full  flex flex-col items-center justify-center gap-4'>
                        <Loading />
                        <p className='text-base text-additional-400'>Please Wait</p>
                    </div>
                </div>
            </div>
        </>
    )
}

export { FloatLoading }
