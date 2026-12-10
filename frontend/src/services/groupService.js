import api from './api';

export const getGroupDetails = async (id, months = 1) => {
    // Append the months parameter to the existing route
    const response = await api.get(`/api/groups/${id}?months=${months}`);
    return response.data;
};

export const addGroup = async (groupData) => {
    await api.post("/api/groups", groupData);
}

export const getGroups = async () => {
    return (await api.get("/api/groups")).data;
}

export const addMembersToGroup = async (groupId, email) => {
    // Payload: { emails: ["bob@example.com", "alice@test.com"] }
    const response = await api.post(`/api/groups/${groupId}/members`, { email });
    return response.data;
};

export const updateGroup = async (id, groupData) => {
    const response = await api.put(`/api/groups/${id}`, groupData);
    return response.data;
};

export const deleteGroup = async (id) => {
    const response = await api.delete(`/api/groups/${id}`);
    return response.data;
};