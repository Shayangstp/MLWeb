import { FC } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

const QuickTableSkeletonLoader: FC = () => {
    return (
        <div className='w-full h-full flex flex-col gap-4 overflow-x-hidden overflow-y-auto'>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((item) => (
                <div
                    key={item}
                    className='w-full flex gap-2'
                >
                    <Skeleton className='h-5 flex-[2] rounded bg-additional-200' />

                    <Skeleton className='h-5 w-5 rounded bg-additional-200' />
                </div>
            ))}
        </div>
    )
}

export { QuickTableSkeletonLoader }
