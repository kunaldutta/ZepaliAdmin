import React, {useState, useEffect} from 'react';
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
import AttributeModal from '../../Components/AttributeModal';
import { BASE_URL } from '../../network/apiClient';
import { colors } from '../../styles/globalStyles';

export default function EditProduct({route,navigation}) {

const { product, color, variant } = route.params;
console.log('PRODUCT ==',product)
const [showCategoryPopup,setShowCategoryPopup] = useState(false);

const [categoryId,setCategoryId] = useState('');
const [categoryName,setCategoryName] = useState('');

const [productName,setProductName] = useState('');
const [productNameHindi,setProductNameHindi] = useState('');
const [productNameNepali,setProductNameNepali] = useState('');

const [searchWords,setSearchWords] = useState('');

const [description,setDescription] = useState('');
const [descriptionHindi,setDescriptionHindi] = useState('');
const [descriptionNepali,setDescriptionNepali] = useState('');

const [colorCode,setColorCode] = useState('#ff0000');
const [colorName,setColorName] = useState('');

const [variants,setVariants] = useState([]);
const [images,setImages] = useState([]);

const [loading,setLoading] = useState(false);
const [returnable, setReturnable] = useState('');
const [returnPolicy, setReturnPolicy] = useState('');
const [productAttribute, setProductAttribute] =
  useState('');
const [showAttributeModal, setShowAttributeModal] =
  useState(false);
const [customAttribute, setCustomAttribute] =
  useState('');


/*
|--------------------------------------------------------------------------
| LOAD DATA
|--------------------------------------------------------------------------
*/

useEffect(()=>{

if(product){

setCategoryId(product.category_id);
setCategoryName(product.category_name || '');

setProductName(product.product_name_en || '');
setProductNameHindi(product.product_name_hi || '');
setProductNameNepali(product.product_name_ne || '');

setSearchWords(product.search_words || '');
setReturnable(product.returnable || '');
setReturnPolicy(product.return_policy || '');

setDescription(product.description || '');
setDescriptionHindi(product.description_hi || '');
setDescriptionNepali(product.description_ne || '');
setProductAttribute(
  product.product_attribute || ''
);

}

{/* COLOR */}

if(color){

setColorName(color.color || '');
setColorCode(color.color_code || '#ff0000');

if(color.images){
const img = color.images.map(i => ({uri:i}));
setImages(img);
}

}

{/* VARIANT */}

if(variant){

setVariants([
{
size: variant.measurement_value,
price: variant.price,
qty: variant.stock
}
]);

}

},[]);


/*
|--------------------------------------------------------------------------
| SELECT IMAGES
|--------------------------------------------------------------------------
*/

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


/*
|--------------------------------------------------------------------------
| UPDATE PRODUCT
|--------------------------------------------------------------------------
*/

const updateProduct = async () => {

    if(!productName || !categoryId){

    Alert.alert("Error","Please fill required fields");
    return;

    }

    setLoading(true);

    const formData = new FormData();

    formData.append("product_id",product.id);
    formData.append("category_id",categoryId);

    formData.append("product_name",productName);
    formData.append("product_name_hi",productNameHindi);
    formData.append("product_name_np",productNameNepali);

    formData.append("search_words",searchWords);

    formData.append("description",description);
    formData.append("description_hi",descriptionHindi);
    formData.append("description_np",descriptionNepali);

    formData.append("color_name",colorName);
    formData.append("color_code",colorCode);

    formData.append("variants",JSON.stringify(variants));
    formData.append('returnable', returnable);
    formData.append(
      'return_policy',
      returnable === 'Y' ? returnPolicy : ''
    );
    formData.append(
      'product_attribute',
      productAttribute === 'Other'
        ? customAttribute
        : productAttribute || ''
    );
   
    images.forEach((img, index) => {

  // Upload only newly selected local images
  if (
    img?.uri &&
    (img.uri.startsWith('file://') ||
     img.uri.startsWith('content://'))
  ) {

    const filename =
      img.fileName ||
      img.uri.split('/').pop() ||
      `product_${index}.jpg`;

    const extension =
      filename.split('.').pop()?.toLowerCase();

    const type =
      img.type ||
      `image/${extension || 'jpeg'}`;

    formData.append('images[]', {
      uri: img.uri,
      name: filename,
      type,
    });
  }
});

    try{

    const response = await fetch(
    `${BASE_URL}/update_product.php`,
    {
    method:"POST",
    body:formData
    }
    );

    const result = await response.json();

    setLoading(false);

    if(result.status === "success"){
    Alert.alert("Success","Product Updated");
    }else{
    Alert.alert("Error",result.message);
    }

    }catch(error){

    setLoading(false);
    console.log(error);

    }

};


/*
|--------------------------------------------------------------------------
| ADD COLOR
|--------------------------------------------------------------------------
*/

const addColor = () => {

navigation.navigate("AddProductColor",{
colors: {name: colorName, code: colorCode},
productId: product.id
});

};


/*
|--------------------------------------------------------------------------
| UPDATE VARIANT PRICE
|--------------------------------------------------------------------------
*/

const updatePrice = (value) => {

const updated = [...variants];
updated[0].price = value;
setVariants(updated);

};


/*
|--------------------------------------------------------------------------
| UPDATE VARIANT STOCK
|--------------------------------------------------------------------------
*/

const updateStock = (value) => {

const updated = [...variants];
updated[0].qty = value;
setVariants(updated);

};


/*
|--------------------------------------------------------------------------
| UI
|--------------------------------------------------------------------------
*/

return(

<SafeAreaView style={styles.safeArea}>

<View style={styles.header}>

<TouchableOpacity onPress={()=>navigation.goBack()}>
<Text style={styles.backBtn}>← Back</Text>
</TouchableOpacity>

<Text style={styles.headerTitle}>Edit Product</Text>

<View style={{width:50}}/>

</View>


<ScrollView contentContainerStyle={styles.container}>

{/* CATEGORY */}

<TouchableOpacity
style={styles.input}
onPress={()=>setShowCategoryPopup(true)}
>
<Text style={{color:categoryName ? "#000" : "#888"}}>
{categoryName ? categoryName : "Select Category"}
</Text>
</TouchableOpacity>

{/* ATTRIBUTES */}
<TouchableOpacity
  style={styles.input}
  onPress={() => setShowAttributeModal(true)}
>
  <Text
    style={{
      color: productAttribute
        ? '#000'
        : '#888',
    }}
  >
    {productAttribute ||
      'Select Product Attribute'}
  </Text>
</TouchableOpacity>
{productAttribute === 'Other' && (
  <TextInput
    style={styles.input}
    placeholder="Enter Product Attribute"
    placeholderTextColor={colors.placeholderTextColor}
    value={customAttribute}
    onChangeText={setCustomAttribute}
  />
)}

{/* PRODUCT NAME */}

<TextInput
style={styles.input}
placeholder="Product Name (English)"
placeholderTextColor={colors.placeholderTextColor}
value={productName}
onChangeText={setProductName}
/>

<TextInput
style={styles.input}
placeholder="Product Name (Hindi)"
placeholderTextColor={colors.placeholderTextColor}
value={productNameHindi}
onChangeText={setProductNameHindi}
/>

<TextInput
style={styles.input}
placeholder="Product Name (Nepali)"
placeholderTextColor={colors.placeholderTextColor}
value={productNameNepali}
onChangeText={setProductNameNepali}
/>


{/* SEARCH WORDS */}

<TextInput
style={styles.input}
placeholder="Search Keywords (Example: saree red nepali saree)"
placeholderTextColor={colors.placeholderTextColor}
value={searchWords}
onChangeText={setSearchWords}
/>


{/* COLOR NAME */}

<TextInput
style={styles.input}
placeholder="Color Name"
placeholderTextColor={colors.placeholderTextColor}
value={colorName}
onChangeText={setColorName}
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
{colorName} ({colorCode})
</Text>

</View>


{/* DESCRIPTION */}

<TextInput
style={styles.description}
placeholder="Description (English)"
placeholderTextColor={colors.placeholderTextColor}
value={description}
onChangeText={setDescription}
multiline
/>

<TextInput
style={styles.description}
placeholder="Description (Hindi)"
placeholderTextColor={colors.placeholderTextColor}
value={descriptionHindi}
onChangeText={setDescriptionHindi}
multiline
/>

<TextInput
style={styles.description}
placeholder="Description (Nepali)"
placeholderTextColor={colors.placeholderTextColor}
value={descriptionNepali}
onChangeText={setDescriptionNepali}
multiline
/>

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
    value={returnPolicy}
    onChangeText={setReturnPolicy}
    multiline
  />
)}

{/* VARIANT EDIT */}

{variants.length > 0 && (

<View style={styles.variantBox}>

<Text style={styles.variantTitle}>
Size : {variants[0].size}
</Text>

<Text style={styles.variantLabel}>Price</Text>

<TextInput
style={styles.input}
keyboardType="numeric"
placeholderTextColor={colors.placeholderTextColor}
value={String(variants[0].price)}
onChangeText={updatePrice}
/>

<Text style={styles.variantLabel}>Stock</Text>

<TextInput
style={styles.input}
keyboardType="numeric"
placeholderTextColor={colors.placeholderTextColor}
value={String(variants[0].qty)}
onChangeText={updateStock}
/>

</View>

)}


{/* IMAGES */}

<TouchableOpacity
style={styles.imageBtn}
onPress={selectImages}
>
<Text style={styles.btnText}>
Change Product Images
</Text>
</TouchableOpacity>


<View style={{flexDirection:'row',flexWrap:'wrap'}}>

{images.map((img,index)=>{

  const imageUri = img.uri.startsWith('file')
    ? img.uri
    : BASE_URL + img.uri;

  return (
    <Image
      key={index}
      source={{ uri: imageUri }}
      style={styles.preview}
    />
  );
})}

</View>

</ScrollView>


{/* BUTTONS */}

<View style={styles.bottomButtons}>

<TouchableOpacity
style={[styles.btn,loading && {opacity:0.7}]}
onPress={updateProduct}
disabled={loading}
>

{loading ? (
<ActivityIndicator color="#fff"/>
) : (
<Text style={styles.btnText}>Update Product</Text>
)}

</TouchableOpacity>

<TouchableOpacity
style={styles.btn}
onPress={addColor}
>
<Text style={styles.btnText}>Add Color</Text>
</TouchableOpacity>

</View>


<CategoryPopup
visible={showCategoryPopup}
onClose={()=>setShowCategoryPopup(false)}
onSelect={(cat)=>{

setCategoryId(cat.id);
setCategoryName(cat.category_name);

setProductAttribute('');

}}
/>
<AttributeModal
  visible={showAttributeModal}
  categoryId={categoryId}
  onClose={() => setShowAttributeModal(false)}
  onSelectAttribute={(item) => {

  setProductAttribute(
    item.attribute_name
  );

  setShowAttributeModal(false);

}}
/>

</SafeAreaView>

);

}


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

input:{
borderWidth:1,
borderColor:'#ddd',
borderRadius:8,
padding:12,
marginBottom:12
},

description:{
borderWidth:1,
borderColor:'#ddd',
borderRadius:8,
padding:12,
marginBottom:12,
height:100
},

label:{fontWeight:'600',marginBottom:10},

colorPickerContainer:{height:260,marginBottom:10},

colorPreviewRow:{
flexDirection:'row',
alignItems:'center',
top:20,
marginBottom:30
},

colorCirclePreview:{
width:24,
height:24,
borderRadius:12,
marginRight:10
},

selectedColor:{fontWeight:'600',fontSize:16},

variantBox:{
borderWidth:1,
borderColor:'#ddd',
borderRadius:8,
padding:15,
marginBottom:15
},

variantTitle:{
fontSize:16,
fontWeight:'bold',
marginBottom:10
},

variantLabel:{
fontWeight:'600',
marginTop:5
},

btn:{
backgroundColor:'#27ae60',
padding:14,
borderRadius:8,
alignItems:'center',
marginTop:10
},

imageBtn:{
backgroundColor:'#444',
padding:12,
borderRadius:8,
alignItems:'center',
marginBottom:10
},

btnText:{color:'#fff',fontWeight:'600'},

preview:{
width:100,
height:100,
marginRight:10,
marginBottom:10
},

bottomButtons:{padding:20},
countryBtn:{
  flex:1,
  padding:12,
  borderWidth:1,
  borderRadius:8,
  marginRight:10,
},

countrySelected:{
  backgroundColor:'#6A1B9A',
},

countryText:{
  fontWeight:'600',
  textAlign:'center',
},

});