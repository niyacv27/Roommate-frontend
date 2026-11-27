import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AppContext = createContext();

export function AppProvider({ children }) {
  

  const [rooms, setRooms] = useState(() => {
    const saved = localStorage.getItem("rr_rooms");

    return saved ? JSON.parse(saved) : [];
  });

 
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem("rr_users");

    return saved ? JSON.parse(saved) : [];
  });

 
  const [requests, setRequests] = useState(() => {
    const saved = localStorage.getItem("rr_requests");

    return saved ? JSON.parse(saved) : [];
  });

 
  const [notifications, setNotifications] = useState(() => {
    const saved =
      localStorage.getItem("rr_notifications");

    return saved ? JSON.parse(saved) : [];
  });

 

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("rr_dark") === "true"
  );

  

  useEffect(() => {
    localStorage.setItem(
      "rr_rooms",
      JSON.stringify(rooms)
    );
  }, [rooms]);

 
  useEffect(() => {
    localStorage.setItem(
      "rr_users",
      JSON.stringify(users)
    );
  }, [users]);

 
  useEffect(() => {
    localStorage.setItem(
      "rr_requests",
      JSON.stringify(requests)
    );
  }, [requests]);

  

  useEffect(() => {
    localStorage.setItem(
      "rr_notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

 

  useEffect(() => {
    localStorage.setItem(
      "rr_dark",
      String(darkMode)
    );

    document.documentElement.classList.toggle(
      "dark",
      darkMode
    );
  }, [darkMode]);

  

  const addRoom = (roomData) => {
    const newRoom = {
      ...roomData,

      id:
        roomData.id ||
        `room-${Date.now()}`,

    
      status: "draft",

      createdAt:
        roomData.createdAt ||
        new Date().toISOString(),
    };

    setRooms((prev) => [
      newRoom,
      ...prev,
    ]);

    return newRoom;
  };

 
  const updateRoom = (
    roomId,
    updatedData
  ) => {
    setRooms((prev) =>
      prev.map((room) => {
        if (
          String(room.id) !==
          String(roomId)
        ) {
          return room;
        }

        
        const cleanedData =
          Object.fromEntries(
            Object.entries(
              updatedData
            ).filter(
              ([, value]) =>
                value !== undefined
            )
          );

        return {
          ...room,
          ...cleanedData,

         
          status:
            cleanedData.status !==
            undefined
              ? cleanedData.status
              : room.status,

          updatedAt:
            new Date().toISOString(),
        };
      })
    );
  };

  

  const deleteRoom = (roomId) => {
    setRooms((prev) =>
      prev.filter(
        (room) =>
          String(room.id) !==
          String(roomId)
      )
    );
  };

 

  const submitRoomForApproval = (
    roomId
  ) => {
    setRooms((prev) =>
      prev.map((room) =>
        String(room.id) ===
        String(roomId)
          ? {
              ...room,
              status: "pending",
              submittedAt:
                new Date().toISOString(),
            }
          : room
      )
    );

    addNotification({
      title:
        "Room submitted for approval",
      text:
        "A room listing has been submitted for administrator review.",
    });
  };

  
  const approveRoom = (
    roomId
  ) => {
    setRooms((prev) =>
      prev.map((room) =>
        String(room.id) ===
        String(roomId)
          ? {
              ...room,
              status: "approved",
              approvedAt:
                new Date().toISOString(),
            }
          : room
      )
    );

    addNotification({
      title:
        "Room approved",
      text:
        "A room listing has been approved and is now live.",
    });
  };

  

  const rejectRoom = (
    roomId
  ) => {
    setRooms((prev) =>
      prev.map((room) =>
        String(room.id) ===
        String(roomId)
          ? {
              ...room,
              status: "rejected",
              rejectedAt:
                new Date().toISOString(),
            }
          : room
      )
    );

    addNotification({
      title:
        "Room rejected",
      text:
        "A room listing has been rejected by the administrator.",
    });
  };

  

  const updateRoomStatus = (
    roomId,
    status
  ) => {
    setRooms((prev) =>
      prev.map((room) =>
        String(room.id) ===
        String(roomId)
          ? {
              ...room,
              status,
            }
          : room
      )
    );
  };

  

  const updateUser = (
    userId,
    data
  ) => {
    setUsers((prev) =>
      prev.map((user) =>
        String(user.id) ===
        String(userId)
          ? {
              ...user,
              ...data,
            }
          : user
      )
    );
  };

  const updateProfile = (
    data
  ) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.email === data.email
          ? {
              ...user,
              ...data,
            }
          : user
      )
    );
  };

  
  const addNotification = (
    notification
  ) => {
    setNotifications((prev) => [
      {
        id:
          `notification-${Date.now()}`,

        createdAt:
          new Date().toISOString(),

        read: false,

        ...notification,
      },

      ...prev,
    ]);
  };

  const markNotificationsRead =
    () => {
      setNotifications((prev) =>
        prev.map(
          (notification) => ({
            ...notification,
            read: true,
          })
        )
      );
    };

 
  const createInterestRequest =
    (data) => {
      const existing =
        requests.find(
          (request) =>
            String(
              request.roomId
            ) ===
              String(
                data.roomId
              ) &&
            String(
              request.userId
            ) ===
              String(
                data.userId
              )
        );

      if (existing) {
        return existing;
      }

      const newRequest = {
        id:
          `request-${Date.now()}`,

        roomId:
          data.roomId,

        roomTitle:
          data.roomTitle,

        userId:
          data.userId,

        userName:
          data.userName,

        userEmail:
          data.userEmail,

        listerId:
          data.listerId,

        listerName:
          data.listerName,

        listerEmail:
          data.listerEmail ||
          "",

        status:
          "pending",

        createdAt:
          new Date().toISOString(),

        paymentStatus:
          "not_paid",

        paymentAmount:
          Number(
            data.paymentAmount ||
            data.deposit ||
            0
          ),

        paymentReference:
          null,

        paidAt:
          null,
      };

      setRequests((prev) => [
        newRequest,
        ...prev,
      ]);

      return newRequest;
    };

  

  const getUserRequests = (
    userId
  ) => {
    return requests.filter(
      (request) =>
        String(
          request.userId
        ) ===
        String(userId)
    );
  };

  

  const getListerRequests = (
    listerId
  ) => {
    return requests.filter(
      (request) =>
        String(
          request.listerId
        ) ===
        String(listerId)
    );
  };

 
  const getRoomRequest = (
    roomId,
    userId
  ) => {
    return requests.find(
      (request) =>
        String(
          request.roomId
        ) ===
          String(roomId) &&
        String(
          request.userId
        ) ===
          String(userId)
    );
  };

 
  const approveInterestRequest =
    (requestId) => {
      setRequests((prev) =>
        prev.map(
          (request) =>
            String(
              request.id
            ) ===
            String(
              requestId
            )
              ? {
                  ...request,
                  status:
                    "approved",
                  approvedAt:
                    new Date().toISOString(),
                }
              : request
        )
      );
    };

  

  const rejectInterestRequest =
    (requestId) => {
      setRequests((prev) =>
        prev.map(
          (request) =>
            String(
              request.id
            ) ===
            String(
              requestId
            )
              ? {
                  ...request,
                  status:
                    "rejected",
                  rejectedAt:
                    new Date().toISOString(),
                }
              : request
        )
      );
    };

 

  const markTokenPaid = (
    requestId,
    amount,
    paymentReference
  ) => {
    const currentRequest =
      requests.find(
        (request) =>
          String(
            request.id
          ) ===
          String(
            requestId
          )
      );

    if (!currentRequest) {
      console.error(
        "Payment failed: request not found",
        requestId
      );

      return null;
    }

    const paidAt =
      new Date().toISOString();

    const updatedRequest = {
      ...currentRequest,

      paymentStatus:
        "paid",

      paymentAmount:
        Number(amount),

      paymentReference,

      paidAt,
    };

   

    setRequests((prev) =>
      prev.map((request) =>
        String(
          request.id
        ) ===
        String(
          requestId
        )
          ? updatedRequest
          : request
      )
    );

   

    const updatedRequests =
      requests.map(
        (request) =>
          String(
            request.id
          ) ===
          String(
            requestId
          )
            ? updatedRequest
            : request
      );

    localStorage.setItem(
      "rr_requests",
      JSON.stringify(
        updatedRequests
      )
    );

    

    addNotification({
      title:
        "Token payment successful",

      text:
        `${currentRequest.userName} paid ₹${Number(
          amount
        ).toLocaleString()} for ${currentRequest.roomTitle}.`,
    });

    return updatedRequest;
  };

  

  const payToken = (
    requestId
  ) => {
    const request =
      requests.find(
        (item) =>
          String(
            item.id
          ) ===
          String(
            requestId
          )
      );

    if (!request) {
      console.error(
        "Payment failed: request not found",
        requestId
      );

      return null;
    }

    const amount =
      Number(
        request.paymentAmount ||
        0
      );

    const paymentReference =
      `RR-${Date.now()}`;

    return markTokenPaid(
      requestId,
      amount,
      paymentReference
    );
  };

  

  const getPaidRequests =
    () => {
      return requests.filter(
        (request) =>
          request.paymentStatus ===
          "paid"
      );
    };

  
  return (
    <AppContext.Provider
      value={{
        
        rooms,
        setRooms,

        addRoom,
        updateRoom,
        deleteRoom,

        submitRoomForApproval,

        approveRoom,
        rejectRoom,

        updateRoomStatus,

       

        users,
        setUsers,

        updateUser,
        updateProfile,

       

        requests,
        setRequests,

        createInterestRequest,
        getRoomRequest,
        getUserRequests,
        getListerRequests,

        approveInterestRequest,
        rejectInterestRequest,

       

        payToken,

        markTokenPaid,

        getPaidRequests,

       

        notifications,
        setNotifications,

        addNotification,
        markNotificationsRead,

        

        darkMode,
        setDarkMode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () =>
  useContext(AppContext);