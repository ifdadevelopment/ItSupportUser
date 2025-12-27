import React from "react";
import Overlay from "../Overlay/Overlay";

const SelfModal = ({
  isItemOpen,
  setIsItemOpen,
  ModuleCompItem,
  setData = null,
  position = "center",
  width = "full",
  getData,
  data = null
}) => {
  return (
    <>
      <div
        style={{
          zIndex: 70,
        }}
        className="fixed top-0 "
      >
        {isItemOpen ? (
          <Overlay
            setIsItemOpen={setIsItemOpen}
            isItemOpen={isItemOpen}
          />
        ) : null}
      </div>
      <div
        className={`flex ${position == "end" ? "justify-end" : "justify-center items-center"}`}
      >
        <div className="fixed top-20 w-full md:w-[80%] xl:w-[50%]  z-[100]">
          {isItemOpen ? (
            <>
              <div className={`flex items-center justify-${position} `}>
                <div
                  className={`
    max-w-5xl mx-auto z-30 bg-white rounded-xl
    overflow-y-auto flex p-2
    ${position === "end" ? "h-full" : "max-h-[80vh]"}
    custom-scrollbar
  `}
                >
                  {setData == null ? <ModuleCompItem getData={getData} setIsItemOpen={setIsItemOpen} data={data} /> :
                    <ModuleCompItem setData={setData} getData={getData} data={data} setIsItemOpen={setIsItemOpen} />}
                </div>
              </div>
            </>
          ) : null}
        </div>

      </div>
    </>
  );
};

export default SelfModal;