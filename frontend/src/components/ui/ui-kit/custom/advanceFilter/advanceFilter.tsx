// import { Popover, PopoverContent, PopoverTrigger } from "@radix-ui/react-popover";
// import ShadSelect from "../custom-ui/select/Select";
// import { useState, useEffect } from "react";
// import { IconSetting } from "@/assets/svg";
// import { Label } from "@radix-ui/react-label";
// import { Badge } from "lucide-react";
// import { Button } from "react-day-picker";

// const EventFilter = ({
//   levels,
//   statuses,
//   onSubmit,
// }: {
//   levels: { label: string; value: string }[];
//   statuses: string[];
//   onSubmit: (query: Record<string, string | number>) => void;
// }) => {
//   const dispatch = useDispatch<AppDispatch>();
//   const [selectedStatus, setStatus] = useState<string[]>([]);
//   const [selectedLevel, setLevel] = useState<string>("");
//   const [dateRange, setDateRange] = useState<{ from: string; to: string }>({ from: "", to: "" });

//   const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(false);

//   const buildQuery = () => {
//     const query: Record<string, string | number> = {};
//     const statusToLevelMap: Record<string, number | number[]> = {
//       critical: 1,
//       high: 2,
//       warning: 3,
//       info: 4,
//       all: [1, 2, 3, 4],
//     };

//     if (selectedStatus.length > 0) {
//       const levelValues = selectedStatus.flatMap((s) => statusToLevelMap[s] ?? []);
//       const uniqueLevels = [...new Set(levelValues)];
//       query.level = uniqueLevels.join(",");
//     }

//     if (selectedLevel) query.level = selectedLevel;
//     if (dateRange.from) query.starts_at__gte = dateRange.from;
//     if (dateRange.to) query.ends_at__lte = dateRange.to;

//     return query;
//   };

//   const SubmitFilter = () => {
//     setIsPopoverOpen(false);
//     const query = buildQuery();
//     onSubmit(query); // Call the onSubmit prop with the query
//   };

//   const resetFilters = () => {
//     setStatus([]);
//     setLevel("");
//     setDateRange({ from: "", to: "" });
//   };

//   const toggleStatus = (newStatus: string) => {
//     setStatus((prevStatus) =>
//       prevStatus.includes(newStatus)
//         ? prevStatus.filter((status) => status !== newStatus)
//         : [...prevStatus, newStatus]
//     );
//   };

//   return (
//     <div>
//       <Popover open={isPopoverOpen} onOpenChange={(open) => setIsPopoverOpen(open)}>
//         <PopoverTrigger>
//           <button id="filter" className="flex gap-2" onClick={resetFilters}>
//             <IconSetting width={24} height={24} />
//             <div className="text-additional-500">Filter</div>
//           </button>
//         </PopoverTrigger>
//         <PopoverContent className="ml-56 mt-2 rounded-xl p-5 flex flex-col gap-6 w-80 h-96">
//           <Label className="text-additional-500">Status</Label>
//           <div>
//             {statuses.map((status) => (
//               <Badge
//                 key={status}
//                 variant={selectedStatus.includes(status) ? "default" : "outline"}
//                 className="mr-1 cursor-pointer"
//                 onClick={() => toggleStatus(status)}
//               >
//                 {status}
//               </Badge>
//             ))}
//           </div>

//           <Label className="text-additional-500">Level</Label>
//           <ShadSelect
//             items={levels}
//             placeholder="Select"
//             value={selectedLevel}
//             onChange={(selectedValue) => setLevel(selectedValue || "")}
//           />
//           <Label className="text-additional-500">Date Range</Label>
//           <DatePickerWithRange dateRange={dateRange} setDateRange={setDateRange} />
//           <Button children={"Submit"} onClick={SubmitFilter} className="mt-5" />
//         </PopoverContent>
//       </Popover>
//     </div>
//   );
// };

// export default EventFilter;
