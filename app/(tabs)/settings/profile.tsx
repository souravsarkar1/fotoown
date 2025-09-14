import React from 'react';
import { Text, View } from 'react-native';
import { useSelector } from 'react-redux';

const Profile = () => {
  const data = useSelector((state: any) => state.auth);
  
  return (
    <View>
      <Text>Profile</Text>
    </View>
  )
}

export default Profile;
