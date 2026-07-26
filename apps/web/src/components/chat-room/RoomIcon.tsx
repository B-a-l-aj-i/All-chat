// Shared icon for every room (sidebar rows + conversation header).
// Swap /public/room-icon.svg to change it everywhere.
export function RoomIcon() {
  return (
    <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F5F5F5]">
      <img src="/room-icon.svg" alt="" className="h-5 w-5" />
    </div>
  );
}
