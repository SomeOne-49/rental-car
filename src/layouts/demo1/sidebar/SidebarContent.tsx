import { SidebarMenu } from './';

const SidebarContent = () => {
  return (
    <div className="sidebar-content flex grow shrink-0 py-5 pe-2">
      <div className="scrollable-y-hover grow shrink-0 flex ps-2 lg:ps-5 pe-1 lg:pe-3 max-h-[calc(100vh-100px)] outline-violet-50">
        <SidebarMenu />
      </div>
    </div>
  );
};

export { SidebarContent };
