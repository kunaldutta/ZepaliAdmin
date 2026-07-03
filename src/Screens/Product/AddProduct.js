import React, {useEffect, useState} from 'react';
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

import CategoryPopup from '../../Components/CategoryPopup';
import VariantPopup from '../../Components/VariantPopup';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../../network/apiClient';
import { colors } from '../../styles/globalStyles';
import OfferModal from '../../Components/OfferModal';
import AttributeModal from '../../Components/AttributeModal';

export default function AddProduct({navigation}) {

const [vendorId,setVendorId] = useState('');
const [countryCode,setCountryCode] = useState('+91');

const [showCategoryPopup,setShowCategoryPopup] = useState(false);
const [showVariantPopup,setShowVariantPopup] = useState(false);

const [categoryId,setCategoryId] = useState('');
const [categoryName,setCategoryName] = useState('');

const [productName,setProductName] = useState('');
const [productNameHindi,setProductNameHindi] = useState('');
const [productNameNepali,setProductNameNepali] = useState('');

const [searchWords,setSearchWords] = useState('');

const [colorCode,setColorCode] = useState('#ff0000');
const [colorName,setColorName] = useState('');
const [colorHindi,setColorHindi] = useState('');
const [colorNepali,setColorNepali] = useState('');

const [description,setDescription] = useState('');
const [descriptionHindi,setDescriptionHindi] = useState('');
const [descriptionNepali,setDescriptionNepali] = useState('');

const [offerPercentage,setOfferPercentage] = useState('');

const [variants,setVariants] = useState([]);
const [images,setImages] = useState([]);

const [loading,setLoading] = useState(false);
const [showOfferModal, setShowOfferModal] = useState(false);

const [selectedOffer, setSelectedOffer] = useState(null);
const [returnable, setReturnable] = useState('');
const [returnPolicy, setReturnPolicy] = useState(
  'Return will be applied until 4 days after delivery',
);
const [showAttributeModal, setShowAttributeModal] =
  useState(false);

const [selectedAttribute, setSelectedAttribute] =
  useState(null);

const [customAttribute, setCustomAttribute] =
  useState('');


/* GET USER */
useEffect(() => {
  const getUser = async () => {
    try {
      const user = await AsyncStorage.getItem('USER_DATA');
      if (user) {
        const parsedUser = JSON.parse(user);
        setVendorId(parsedUser.id);
      }
    } catch (error) {
      console.log(error);
    }
  };
  getUser();
}, []);


/* RESET FORM */
const resetForm = () => {
setCategoryId('');
setCategoryName('');
setProductName('');
setProductNameHindi('');
setProductNameNepali('');
setSearchWords('');
setColorCode('#ff0000');
setColorName('');
setColorHindi('');
setColorNepali('');
setDescription('');
setDescriptionHindi('');
setDescriptionNepali('');
setOfferPercentage('');
setVariants([]);
setImages([]);
setReturnable('');
setReturnPolicy(
  'Return will be applied until 4 days after delivery',
);
};


/* SELECT IMAGES */
const selectImages = () => {
launchImageLibrary(
{
mediaType:'photo',
selectionLimit:4
},
response => {
if(response.didCancel) return;
if(response.assets){
setImages(response.assets);
}
});
};


/* ADD PRODUCT */
const addProduct = async () => {

if(!productName || !categoryId){
Alert.alert("Error","Please fill required fields");
return;
}

if(!colorName){
Alert.alert("Error","Please enter color name");
return;
}

if(!offerPercentage){
Alert.alert("Error","Please enter offer percentage");
return;
}

if(variants.length === 0){
Alert.alert("Error","Please add variants");
return;
}
if (!returnable) {
  Alert.alert('Error', 'Please select returnable option');
  return;
}
setLoading(true);

const formData = new FormData();

formData.append("vendor_id",vendorId);
formData.append("country_code",countryCode);

formData.append("category_id",categoryId);
formData.append("product_name",productName);
formData.append("product_name_hi",productNameHindi);
formData.append("product_name_np",productNameNepali);

formData.append("search_words",searchWords);

formData.append("color_name",colorName);
formData.append("color_code",colorCode);
formData.append("color_hi",colorHindi);
formData.append("color_np",colorNepali);

formData.append("description",description);
formData.append("description_hi",descriptionHindi);
formData.append("description_np",descriptionNepali);

formData.append("offer_percentage",offerPercentage);

formData.append("variants",JSON.stringify(variants));
formData.append(
  "offer_id",
  selectedOffer?.id || ''
);
formData.append('returnable', returnable);
formData.append('return_policy', returnPolicy);

formData.append(
  'product_attribute',
  selectedAttribute?.attribute_name === 'Other'
    ? customAttribute
    : selectedAttribute?.attribute_name || ''
);

images.forEach((img)=>{
const uri = img.uri;
const filename = uri.split('/').pop();
const match = /\.(\w+)$/.exec(filename);
const type = match ? `image/${match[1]}` : `image`;

console.log('DATA ====',formData);

formData.append("images[]",{
uri,
name: filename,
type
});
});

try{

const response = await fetch(`${BASE_URL}add_product.php`,{
method:"POST",
headers:{
"Content-Type":"multipart/form-data"
},
body:formData
});

const result = await response.json();

setLoading(false);

if(result.status === "success"){

Alert.alert(
"Product Added",
"Do you want to add more colors?",
[
{
text:"Add More Colors",
onPress:()=>{
navigation.navigate("AddProductColor",{productId: result.product_id});
}
},
{
text:"Done",
onPress:()=>resetForm()
}
]
);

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

<Text style={styles.headerTitle}>Add Product</Text>
<View style={{width:50}}/>
</View>

<ScrollView contentContainerStyle={styles.container}>

{/* COUNTRY */}
<Text style={styles.label}>Select Country</Text>

<View style={{flexDirection:'row',marginBottom:15}}>

<TouchableOpacity
style={[styles.countryBtn, countryCode === '+91' && styles.countrySelected]}
onPress={()=>setCountryCode('+91')}>
<Text style={[styles.countryText, countryCode === '+91' && {color:'#fff'}]}>
🇮🇳 +91 India
</Text>
</TouchableOpacity>

<TouchableOpacity
style={[styles.countryBtn, countryCode === '+977' && styles.countrySelected]}
onPress={()=>setCountryCode('+977')}>
<Text style={[styles.countryText, countryCode === '+977' && {color:'#fff'}]}>
🇳🇵 +977 Nepal
</Text>
</TouchableOpacity>

</View>

{/* CATEGORY */}
<TouchableOpacity style={styles.input} onPress={()=>setShowCategoryPopup(true)}>
<Text style={{color:categoryName ? "#000" : "#888"}}>
{categoryName || "Select Category"}
</Text>
</TouchableOpacity>

{/* ATTRIBUTE */}
<TouchableOpacity
  style={styles.input}
  onPress={() => setShowAttributeModal(true)}
>
  <Text
    style={{
      color: selectedAttribute ? '#000' : '#888',
    }}>
    {selectedAttribute?.attribute_name ||
      'Select Product Attribute'}
  </Text>
</TouchableOpacity>
{selectedAttribute?.attribute_name === 'Other' && (
  <TextInput
    style={styles.input}
    placeholder="Enter Product Attribute"
    placeholderTextColor={colors.placeholderTextColor}
    value={customAttribute}
    onChangeText={setCustomAttribute}
  />
)}

{/* PRODUCT NAME */}
<TextInput style={styles.input} placeholder="Product Name (English)" placeholderTextColor={colors.placeholderTextColor} value={productName} onChangeText={setProductName}/>
<TextInput style={styles.input} placeholderTextColor={colors.placeholderTextColor} placeholder="Product Name (Hindi)" value={productNameHindi} onChangeText={setProductNameHindi}/>
<TextInput style={styles.input} placeholderTextColor={colors.placeholderTextColor} placeholder="Product Name (Nepali)" value={productNameNepali} onChangeText={setProductNameNepali}/>

{/* SEARCH */}
<TextInput style={styles.searchBox} placeholder="Search Keywords" placeholderTextColor={colors.placeholderTextColor} value={searchWords} onChangeText={setSearchWords} multiline/>

{/* COLOR */}
<TextInput style={styles.input} placeholder="Color Name (English)" placeholderTextColor={colors.placeholderTextColor} value={colorName} onChangeText={setColorName}/>
<TextInput style={styles.input} placeholderTextColor={colors.placeholderTextColor} placeholder="Color Name (Hindi)" value={colorHindi} onChangeText={setColorHindi}/>
<TextInput style={styles.input} placeholderTextColor={colors.placeholderTextColor} placeholder="Color Name (Nepali)" value={colorNepali} onChangeText={setColorNepali}/>

<Text style={styles.label}>Pick Color</Text>
<View style={styles.colorPickerContainer}>
<ColorPicker
color={colorCode}
onColorChangeComplete={(c)=>setColorCode(c)}
thumbSize={30}
sliderSize={30}
/>
</View>

{/* DESCRIPTION */}
<TextInput style={styles.description}
 placeholder="Description (English)" 
 placeholderTextColor={colors.placeholderTextColor} value={description} onChangeText={setDescription} multiline/>
<TextInput style={styles.description}
 placeholderTextColor={colors.placeholderTextColor} placeholder="Description (Hindi)" value={descriptionHindi} onChangeText={setDescriptionHindi} multiline/>
<TextInput style={styles.description} placeholderTextColor={colors.placeholderTextColor} placeholder="Description (Nepali)" value={descriptionNepali} onChangeText={setDescriptionNepali} multiline/>

{/* OFFER */}

<TouchableOpacity
  style={styles.input}
  onPress={() => setShowOfferModal(true)}
>
  <Text
    style={{
      color: selectedOffer ? '#000' : '#888',
    }}>
    {selectedOffer
      ? `${selectedOffer.title} (${selectedOffer.offer_percentage}% OFF)`
      : 'Select Offer'}
  </Text>
</TouchableOpacity>

{/* RETURNABLE */}

<Text style={styles.label}>Returnable Product?</Text>

<View
  style={{
    flexDirection: 'row',
    marginBottom: 15,
  }}>
  
  <TouchableOpacity
    style={[
      styles.countryBtn,
      returnable === 'Y' && styles.countrySelected,
    ]}
    onPress={() => setReturnable('Y')}>
    <Text
      style={[
        styles.countryText,
        returnable === 'Y' && {color: '#fff'},
      ]}>
      Yes
    </Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={[
      styles.countryBtn,
      returnable === 'N' && styles.countrySelected,
    ]}
    onPress={() => setReturnable('N')}>
    <Text
      style={[
        styles.countryText,
        returnable === 'N' && {color: '#fff'},
      ]}>
      No
    </Text>
  </TouchableOpacity>
</View>
{returnable === 'Y' && (
  <TextInput
    style={styles.description}
    placeholder="Return Policy"
    placeholderTextColor={colors.placeholderTextColor}
    value={returnPolicy}
    onChangeText={setReturnPolicy}
    multiline
  />
)}

{/* VARIANTS */}
<TouchableOpacity style={styles.input} onPress={()=>setShowVariantPopup(true)}>
<Text style={{color:variants.length ? "#000" : "#888"}}>
{variants.length ? `${variants.length} Variants Added` : "Add Size / Weight"}
</Text>
</TouchableOpacity>

{variants.map((item,index)=>(
<Text key={index} style={styles.variantItem}>
{item.size} | ₹{item.price} | Stock: {item.qty}
</Text>
))}

{/* IMAGES */}
<TouchableOpacity style={styles.imageBtn} onPress={selectImages}>
<Text style={styles.btnText}>Select Images</Text>
</TouchableOpacity>

<View style={{flexDirection:'row',flexWrap:'wrap'}}>
{images.map((img,index)=>(
<Image key={index} source={{uri:img.uri}} style={styles.preview}/>
))}
</View>

{/* SUBMIT */}
<TouchableOpacity style={styles.btn} onPress={addProduct}>
{loading ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnText}>Add Product</Text>}
</TouchableOpacity>

</ScrollView>

<CategoryPopup
visible={showCategoryPopup}
onClose={()=>setShowCategoryPopup(false)}
onSelect={(cat)=>{
setCategoryId(cat.id);
setCategoryName(cat.category_name);
setSelectedAttribute(null);
setCustomAttribute('');
}}
/>

<VariantPopup
  visible={showVariantPopup}
  categoryId={categoryId}
  onClose={() => setShowVariantPopup(false)}
  onSave={(data) => setVariants(data)}
/>


<OfferModal
  visible={showOfferModal}
  onClose={() => setShowOfferModal(false)}
  onSelectOffer={(offer) => {

    setSelectedOffer(offer);

    setOfferPercentage(
      offer.offer_percentage.toString(),
    );

    setShowOfferModal(false);
  }}
/>

<AttributeModal
  visible={showAttributeModal}
  categoryId={categoryId}
  onClose={() => setShowAttributeModal(false)}
  onSelectAttribute={(attribute) => {

    setSelectedAttribute(attribute);

    setShowAttributeModal(false);

  }}
/>

</SafeAreaView>

);

}


const styles = StyleSheet.create({
safeArea:{flex:1,backgroundColor:'#fff'},
header:{flexDirection:'row',justifyContent:'space-between',padding:15},
container:{padding:20},
input:{borderWidth:1,borderColor:'#ddd',borderRadius:8,padding:12,marginBottom:12},
description:{borderWidth:1,borderColor:'#ddd',borderRadius:8,padding:12,marginBottom:12,height:100},
searchBox:{borderWidth:1,borderColor:'#ddd',borderRadius:8,padding:12,marginBottom:12,height:90},
label:{fontWeight:'600',marginBottom:10},
btn:{backgroundColor:'#6A1B9A',padding:14,borderRadius:8,alignItems:'center'},
btnText:{color:'#fff',fontWeight:'600'},
imageBtn:{backgroundColor:'#444',padding:12,borderRadius:8,alignItems:'center',marginBottom:10},
preview:{width:100,height:100,marginRight:10,marginBottom:10},
variantItem:{marginBottom:5},
countryBtn:{flex:1,padding:12,borderWidth:1,borderRadius:8,marginRight:10},
countrySelected:{backgroundColor:'#6A1B9A'},
countryText:{fontWeight:'600'},
});