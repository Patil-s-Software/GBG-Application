import api from './api';


export const getGroupDetails = async (groupId) => {
  const response = await api.get(`/group/${groupId}`);
  return response.data;
};

export const addGroup = async (groupData) => {
    await api.post("/group", groupData);
}

export const getGroups = async () => {
    return (await api.get("/group")).data;
}

export const addMembersToGroup = async (groupId, emails) => {
    // Payload: { emails: ["bob@example.com", "alice@test.com"] }
    const response = await api.post(`/groupmembers/group/${groupId}/members`, { emails });
    return response.data;
};