import { FC } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
const InputSkeltonLoader: FC = () => {
    return (
        <div className='w-full flex flex-col gap-2'>
            <Skeleton className='h-6 w-40 rounded bg-additional-300' />
            <Skeleton className='h-10 w-full rounded bg-additional-200' />
        </div>
    )
}

export { InputSkeltonLoader }
