import { NativeModules } from 'react-native';

const { CameraModule } = NativeModules;

export const takePhoto = async (): Promise<{ uri: string }> => {
  return await CameraModule.takePhoto();
};
