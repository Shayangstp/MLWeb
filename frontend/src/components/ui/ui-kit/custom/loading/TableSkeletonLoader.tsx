import { FC } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
const TableSkeletonLoader: FC = () => {
    return (
        <Table>
            <TableHeader>
                <TableRow className='border-additional-300'>
                    <TableHead className='py-2 px-1'>
                        <Skeleton className='h-5 w-full rounded bg-additional-300' />
                    </TableHead>
                    <TableHead className='py-2 px-1'>
                        <Skeleton className='h-5 w-full rounded bg-additional-300' />
                    </TableHead>
                    <TableHead className='py-2 px-1 hidden lg:table-cell'>
                        <Skeleton className='h-5 w-full rounded bg-additional-300' />
                    </TableHead>
                    <TableHead className='py-2 px-1 hidden lg:table-cell'>
                        <Skeleton className='h-5 w-full rounded bg-additional-300' />
                    </TableHead>
                    <TableHead className='py-2 px-1 hidden lg:table-cell'>
                        <Skeleton className='h-5 w-full rounded bg-additional-300' />
                    </TableHead>{' '}
                    <TableHead className='py-2 px-1 hidden lg:table-cell'>
                        <Skeleton className='h-5 w-full rounded bg-additional-300' />
                    </TableHead>
                    <TableHead className='w-6 py-2 px-1'></TableHead>
                </TableRow>
            </TableHeader>

            <TableBody>
                {[1, 2, 3, 4, 5, 6].map((item) => (
                    <TableRow
                        key={item}
                        className='border-none'
                    >
                        <TableCell className='py-2 px-1'>
                            <Skeleton className='h-5 w-full rounded bg-additional-200' />
                        </TableCell>
                        <TableCell className='py-2 px-1'>
                            <Skeleton className='h-5 w-full rounded bg-additional-500' />
                        </TableCell>
                        <TableCell className='py-2 px-1 hidden lg:table-cell'>
                            <Skeleton className='h-5 w-full rounded bg-additional-200' />
                        </TableCell>
                        <TableCell className='py-2 px-1 hidden lg:table-cell'>
                            <Skeleton className='h-5 w-full rounded bg-additional-200' />
                        </TableCell>
                        <TableCell className='py-2 px-1 hidden lg:table-cell'>
                            <Skeleton className='h-5 w-full rounded bg-additional-200' />
                        </TableCell>
                        <TableCell className='py-2 px-1 hidden lg:table-cell'>
                            <Skeleton className='h-5 w-full rounded bg-additional-200' />
                        </TableCell>
                        <TableCell className='py-2 px-1'>
                            <Skeleton className='h-5 w-5 rounded bg-additional-200' />
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}

export { TableSkeletonLoader }
