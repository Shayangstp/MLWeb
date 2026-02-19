import { FC } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { InputSkeltonLoader } from './InputSkeltonLoader'

const FormSkeltonLoader: FC = () => {
    return (
        <div className='w-full h-full flex flex-col gap-4 overflow-x-hidden overflow-y-auto p-4'>
            <InputSkeltonLoader />

            <div className='w-full grid grid-cols-1 lg:grid-cols-2 gap-4'>
                <InputSkeltonLoader />
                <InputSkeltonLoader />
            </div>

            <div className='w-full grid grid-cols-1 lg:grid-cols-2 gap-4'>
                <InputSkeltonLoader />
                <InputSkeltonLoader />
            </div>

            <Skeleton className='h-6 w-40 rounded bg-additional-500 mt-4' />

            <div className='w-full grid grid-cols-1 lg:grid-cols-2 gap-4'>
                <InputSkeltonLoader />
                <InputSkeltonLoader />
            </div>

            <div className='w-full grid grid-cols-1 lg:grid-cols-2 gap-4'>
                <InputSkeltonLoader />
                <InputSkeltonLoader />
            </div>
        </div>
    )
}

export { FormSkeltonLoader }
