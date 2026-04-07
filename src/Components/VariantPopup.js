import React, {useState} from 'react';
import {
View,
Text,
Modal,
TextInput,
TouchableOpacity,
FlatList,
StyleSheet,
Dimensions
} from 'react-native';
import { colors } from '../styles/globalStyles';

const SCREEN_HEIGHT = Dimensions.get('window').height;

export default function VariantPopup({visible,onClose,onSave}) {

const [variants,setVariants] = useState([]);

const [size,setSize] = useState('');
const [price,setPrice] = useState('');
const [qty,setQty] = useState('');

const addVariant = () => {

if(!size || !price || !qty) return;

setVariants([
...variants,
{
size:size,
price:price,
qty:qty
}
]);

setSize('');
setPrice('');
setQty('');

};

return(

<Modal
visible={visible}
transparent={true}
animationType="slide"
presentationStyle="overFullScreen"
>

<View style={styles.overlay}>

{/* CLOSE AREA */}
<TouchableOpacity style={styles.background} onPress={onClose}/>

<View style={styles.sheet}>

<View style={styles.handle}/>

<Text style={styles.title}>Add Size / Weight</Text>

{/* INPUT ROW */}

<View style={styles.row}>

<TextInput
style={styles.input}
placeholder="Size / Weight"
value={size}
onChangeText={setSize}
placeholderTextColor={colors.placeholderTextColor}
/>

<TextInput
style={styles.input}
placeholder="Price"
keyboardType="numeric"
value={price}
onChangeText={setPrice}
placeholderTextColor={colors.placeholderTextColor}
/>

<TextInput
style={styles.input}
placeholder="Stock"
keyboardType="numeric"
value={qty}
onChangeText={setQty}
placeholderTextColor={colors.placeholderTextColor}
/>

</View>

{/* ADD BUTTON */}

<TouchableOpacity style={styles.addBtn} onPress={addVariant}>
<Text style={{color:"#fff"}}>Add Variant</Text>
</TouchableOpacity>

{/* VARIANT LIST */}

<FlatList
data={variants}
keyExtractor={(item,index)=>index.toString()}
renderItem={({item})=>(
<View style={styles.itemRow}>

<Text style={styles.item}>
{item.size}
</Text>

<Text style={styles.item}>
₹ {item.price}
</Text>

<Text style={styles.item}>
Stock: {item.qty}
</Text>

</View>
)}
/>

{/* SAVE BUTTON */}

<TouchableOpacity
style={styles.saveBtn}
onPress={()=>{

onSave(variants);
onClose();

}}
>

<Text style={{color:"#fff"}}>Save Variants</Text>

</TouchableOpacity>

</View>

</View>

</Modal>

);

}

const styles = StyleSheet.create({

overlay:{
flex:1,
justifyContent:'flex-end'
},

background:{
flex:1,
backgroundColor:'rgba(0,0,0,0.5)'
},

sheet:{
height:SCREEN_HEIGHT * 0.55,
backgroundColor:'#fff',
borderTopLeftRadius:20,
borderTopRightRadius:20,
padding:20
},

handle:{
width:50,
height:5,
backgroundColor:'#ccc',
borderRadius:5,
alignSelf:'center',
marginBottom:10
},

title:{
fontSize:18,
fontWeight:'700',
marginBottom:20,
textAlign:'center'
},

row:{
flexDirection:'row',
justifyContent:'space-between'
},

input:{
borderWidth:1,
borderColor:'#ccc',
flex:1,
padding:10,
borderRadius:6,
marginRight:8
},

addBtn:{
backgroundColor:'#6A1B9A',
padding:12,
marginTop:12,
alignItems:'center',
borderRadius:6
},

itemRow:{
flexDirection:'row',
justifyContent:'space-between',
paddingVertical:8
},

item:{
fontSize:14
},

saveBtn:{
backgroundColor:'green',
padding:14,
marginTop:20,
alignItems:'center',
borderRadius:6
}

});