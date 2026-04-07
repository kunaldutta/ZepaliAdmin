import React, {useState} from 'react';
import {
View,
Text,
TextInput,
StyleSheet,
TouchableOpacity,
Alert,
Image,
ScrollView,
ActivityIndicator
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';
import {launchImageLibrary} from 'react-native-image-picker';
import ColorPicker from 'react-native-wheel-color-picker';

import VariantPopup from '../../Components/VariantPopup';
import { BASE_URL } from '../../network/apiClient';
import { colors } from '../../styles/globalStyles';

export default function AddProductColor({route,navigation}) {

const {productId} = route.params;

const [colorName,setColorName] = useState('');
const [colorCode,setColorCode] = useState('#ff0000');

const [colorHindi,setColorHindi] = useState('');
const [colorNepali,setColorNepali] = useState('');

const [description,setDescription] = useState('');
const [descriptionHindi,setDescriptionHindi] = useState('');
const [descriptionNepali,setDescriptionNepali] = useState('');

const [offerPercentage,setOfferPercentage] = useState('');

const [variants,setVariants] = useState([]);
const [images,setImages] = useState([]);

const [showVariantPopup,setShowVariantPopup] = useState(false);
const [loading,setLoading] = useState(false);


/* SELECT IMAGES */

const selectImages = () => {
launchImageLibrary(
{
mediaType:'photo',
selectionLimit:4
},
response => {
if(response.assets){
setImages(response.assets);
}
});
};


/* RESET */

const resetForm = () => {
setColorName('');
setColorCode('#ff0000');

setColorHindi('');
setColorNepali('');

setDescription('');
setDescriptionHindi('');
setDescriptionNepali('');

setOfferPercentage('');

setVariants([]);
setImages([]);
};


/* ADD COLOR */

const addColor = async () => {

if(!colorName){
Alert.alert("Error","Please enter color name");
return;
}

if(!description){
Alert.alert("Error","Please enter description");
return;
}

if(!offerPercentage){
Alert.alert("Error","Please enter offer %");
return;
}

if(variants.length === 0){
Alert.alert("Error","Please add variants");
return;
}

setLoading(true);

const formData = new FormData();

formData.append("product_id",productId);

formData.append("color_name",colorName);
formData.append("color_code",colorCode);

formData.append("color_hi",colorHindi);
formData.append("color_np",colorNepali);

formData.append("description",description);
formData.append("description_hi",descriptionHindi);
formData.append("description_np",descriptionNepali);

formData.append("offer_percentage",offerPercentage);

formData.append("variants",JSON.stringify(variants));

images.forEach((img,index)=>{
formData.append("images[]",{
uri:img.uri,
name:img.fileName || `color_${index}.jpg`,
type:img.type || "image/jpeg"
});
});

try{

const response = await fetch(`${BASE_URL}/add_product_color.php`,{
method:"POST",
body:formData,
headers:{
'Content-Type':'multipart/form-data'
}
});

const result = await response.json();

setLoading(false);

if(result.status === "success"){

Alert.alert("Success","Color added successfully");

resetForm();

}else{
Alert.alert("Error",result.message);
}

}catch(error){
setLoading(false);
console.log(error);
Alert.alert("Error","Something went wrong");
}

};


return(

<SafeAreaView style={styles.safeArea}>

<View style={styles.header}>
<TouchableOpacity onPress={()=>navigation.goBack()}>
<Text style={styles.backBtn}>← Back</Text>
</TouchableOpacity>

<Text style={styles.headerTitle}>Add Product Color</Text>
<View style={{width:50}}/>
</View>

<ScrollView contentContainerStyle={styles.container}>

{/* COLOR NAME */}
<TextInput
style={styles.input}
placeholder="Color Name (English)"
value={colorName}
onChangeText={setColorName}
placeholderTextColor={colors.placeholderTextColor}
/>

<TextInput
style={styles.input}
placeholder="Color Name (Hindi)"
value={colorHindi}
onChangeText={setColorHindi}
placeholderTextColor={colors.placeholderTextColor}
/>

<TextInput
style={styles.input}
placeholder="Color Name (Nepali)"
value={colorNepali}
onChangeText={setColorNepali}
placeholderTextColor={colors.placeholderTextColor}
/>


{/* COLOR PICKER */}
<Text style={styles.label}>Pick Color</Text>

<View style={styles.colorPickerContainer}>
<ColorPicker
color={colorCode}
onColorChangeComplete={(c)=>setColorCode(c)}
thumbSize={30}
sliderSize={30}
/>
</View>

<View style={styles.colorPreviewRow}>
<View style={[styles.colorCirclePreview,{backgroundColor:colorCode}]}/>
<Text style={styles.selectedColor}>
{colorName || "Custom"} ({colorCode})
</Text>
</View>


{/* DESCRIPTION */}
<TextInput style={styles.description} placeholder="Description (English)" placeholderTextColor={colors.placeholderTextColor} value={description} onChangeText={setDescription} multiline/>
<TextInput style={styles.description} placeholder="Description (Hindi)" placeholderTextColor={colors.placeholderTextColor} value={descriptionHindi} onChangeText={setDescriptionHindi} multiline/>
<TextInput style={styles.description} placeholder="Description (Nepali)" placeholderTextColor={colors.placeholderTextColor} value={descriptionNepali} onChangeText={setDescriptionNepali} multiline/>


{/* OFFER */}
<TextInput
style={styles.input}
placeholder="Offer %"
placeholderTextColor={colors.placeholderTextColor}
value={offerPercentage}
onChangeText={setOfferPercentage}
keyboardType="numeric"
/>


{/* VARIANTS */}
<TouchableOpacity
style={styles.input}
onPress={()=>setShowVariantPopup(true)}
>
<Text style={{color:variants.length ? "#000" : "#888"}}>
{variants.length ? `${variants.length} Variants Added` : "Add Size / Weight"}
</Text>
</TouchableOpacity>

{variants.map((item,index)=>(
<Text key={index} style={styles.variantItem}>
{item.size} | ₹{item.price} | Stock {item.qty}
</Text>
))}


{/* IMAGES */}
<TouchableOpacity style={styles.imageBtn} onPress={selectImages}>
<Text style={styles.btnText}>Select Images (Max 4)</Text>
</TouchableOpacity>

<View style={{flexDirection:'row',flexWrap:'wrap'}}>
{images.map((img,index)=>(
<Image key={index} source={{uri:img.uri}} style={styles.preview}/>
))}
</View>


{/* BUTTON */}
<TouchableOpacity
style={[styles.btn,loading && {opacity:0.7}]}
onPress={addColor}
disabled={loading}
>
{loading ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnText}>Add Color</Text>}
</TouchableOpacity>

</ScrollView>


<VariantPopup
visible={showVariantPopup}
onClose={()=>setShowVariantPopup(false)}
onSave={(data)=>setVariants(data)}
/>

</SafeAreaView>
);

}


/* STYLES */

const styles = StyleSheet.create({

safeArea:{flex:1,backgroundColor:'#fff'},

header:{
flexDirection:'row',
alignItems:'center',
justifyContent:'space-between',
padding:15,
borderBottomWidth:1,
borderBottomColor:'#eee'
},

backBtn:{fontSize:16,color:'#6A1B9A',fontWeight:'600'},
headerTitle:{fontSize:18,fontWeight:'700'},

container:{padding:20},

input:{borderWidth:1,borderColor:'#ddd',borderRadius:8,padding:12,marginBottom:12},
description:{borderWidth:1,borderColor:'#ddd',borderRadius:8,padding:12,marginBottom:12,height:100},

label:{fontWeight:'600',marginBottom:10},

colorPickerContainer:{height:260,marginBottom:10},

colorPreviewRow:{flexDirection:'row',alignItems:'center',marginBottom:25},
colorCirclePreview:{width:24,height:24,borderRadius:12,marginRight:10},
selectedColor:{fontWeight:'600',fontSize:16},

variantItem:{marginBottom:5,color:"#444"},

btn:{backgroundColor:'#6A1B9A',padding:14,borderRadius:8,alignItems:'center'},
imageBtn:{backgroundColor:'#444',padding:12,borderRadius:8,alignItems:'center',marginBottom:10},
btnText:{color:'#fff',fontWeight:'600'},

preview:{width:100,height:100,marginRight:10,marginBottom:10}

});