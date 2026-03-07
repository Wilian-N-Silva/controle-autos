export default function VehicleConfirmationCardLoading() {
  return (
    <div className=" w-full max-w-80 opacity bg-white/5  rounded-2xl ">
      <div className="flex flex-row gap-4 p-4 items-center animate-pulse">
        <div className="w-16 aspect-square bg-white rounded-md"></div>

        <div className="flex flex-col w-full gap-2">
          <span className="bg-white h-2 rounded"></span>
          <div className="grid grid-cols-3 gap-2">
            <span className="bg-white col-span-1 h-2 rounded"></span>
            <span className="bg-white col-span-1 h-2 rounded"></span>
          </div>
        </div>
      </div>
    </div>
  )
}
